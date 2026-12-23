export interface ParsedBulkResult {
  rows: Record<string, string>[];
  detectedCurrency: 'INR' | 'USD';
}

/**
 * Parses RFC-4180 CSV text (supporting quoted fields, escaped quotes, and embedded newlines).
 */
export function parseCsvRecords(rawText: string): string[][] {
  const text = rawText.charCodeAt(0) === 0xfeff ? rawText.slice(1) : rawText;
  const records: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cur += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cur.trim());
      cur = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') {
        i += 1;
      }
      row.push(cur.trim());
      if (row.some((cell) => cell !== '')) {
        records.push(row);
      }
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }

  row.push(cur.trim());
  if (row.some((cell) => cell !== '')) {
    records.push(row);
  }
  return records;
}

function normalizeRowKeys(rawObj: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawObj)) {
    const key = String(k || '').trim();
    if (!key) continue;
    out[key] = v === null || v === undefined ? '' : String(v).trim();
  }
  return out;
}

function mergeDuplicateTitleRows(rows: Record<string, string>[]): Record<string, string>[] {
  const byTitle = new Map<string, Record<string, string>[]>();
  const order: string[] = [];
  for (const r of rows) {
    const key = (r.title || '').trim().toLowerCase();
    if (!key) continue;
    if (!byTitle.has(key)) {
      byTitle.set(key, []);
      order.push(key);
    }
    byTitle.get(key)!.push(r);
  }

  const merged: Record<string, string>[] = [];
  for (const key of order) {
    const group = byTitle.get(key)!;
    if (group.length === 1 || group.some((g) => Boolean(g.sizes))) {
      merged.push(...group);
      continue;
    }
    // Multiple rows for the same product title with different sizes/prices -> combine into sizes
    const base = { ...group[0] };
    const sizeEntries: string[] = [];
    for (const item of group) {
      const sz = (item.size || '').trim();
      const pr = Number(item.price);
      const cmp = Number(item.compareAtPrice);
      if (sz && Number.isFinite(pr) && pr > 0) {
        sizeEntries.push(
          Number.isFinite(cmp) && cmp > pr ? `${sz}:${pr}:${cmp}` : `${sz}:${pr}`
        );
      }
    }
    if (sizeEntries.length > 0) {
      base.sizes = sizeEntries.join('|');
    }
    merged.push(base);
  }
  return merged;
}

function detectCurrency(rows: Record<string, string>[]): 'INR' | 'USD' {
  const explicit = rows.find((r) => r.priceCurrency)?.priceCurrency?.toUpperCase();
  if (explicit === 'INR' || explicit === 'USD') return explicit;
  const prices = rows
    .map((r) => Number(r.price))
    .filter((n) => Number.isFinite(n) && n > 0)
    .sort((a, b) => a - b);
  if (prices.length === 0) return 'INR';
  const median = prices[Math.floor(prices.length / 2)];
  return median >= 1500 ? 'INR' : 'USD';
}

/**
 * Parses an uploaded .xlsx, .xls, or .csv file into bulk-import product rows.
 */
export async function parseBulkProductFile(file: File): Promise<ParsedBulkResult> {
  const lower = file.name.toLowerCase();
  let rows: Record<string, string>[] = [];

  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
    const XLSX = await import('xlsx');
    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer, { type: 'array' });
    const preferredSheet =
      wb.SheetNames.find((n) => n.toLowerCase() === 'products') ||
      wb.SheetNames.find((n) => n.toLowerCase().includes('bulk import (inr)')) ||
      wb.SheetNames.find((n) => n.toLowerCase().includes('bulk import')) ||
      wb.SheetNames[0];

    const sheet = wb.Sheets[preferredSheet];
    const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
    rows = jsonRows.map(normalizeRowKeys).filter((r) => Boolean(r.title));

    // If a "Size Variants" sheet exists and products lack `sizes`, attach variants from it
    const variantsSheetName = wb.SheetNames.find((n) =>
      n.toLowerCase().includes('size variant')
    );
    if (variantsSheetName && rows.some((r) => !r.sizes)) {
      const vSheet = wb.Sheets[variantsSheetName];
      const vRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(vSheet, { defval: '' });
      const byProductTitle = new Map<string, string[]>();
      for (const vr of vRows) {
        const titleKey = String(vr['Product Title'] || vr.title || '').trim().toLowerCase();
        const isSwatch = String(vr['Is Swatch'] || '').trim().toLowerCase() === 'yes';
        const sizeLabel = String(vr['Size / Option'] || vr.size || '').trim();
        const priceVal = Number(vr['Price (INR)'] ?? vr.price ?? 0);
        const compVal = Number(vr['Compare At Price (INR)'] ?? vr.compareAtPrice ?? 0);
        if (!titleKey || isSwatch || !sizeLabel || !Number.isFinite(priceVal) || priceVal <= 0) {
          continue;
        }
        const entry =
          Number.isFinite(compVal) && compVal > priceVal
            ? `${sizeLabel}:${priceVal}:${compVal}`
            : `${sizeLabel}:${priceVal}`;
        if (!byProductTitle.has(titleKey)) byProductTitle.set(titleKey, []);
        byProductTitle.get(titleKey)!.push(entry);
      }
      rows = rows.map((r) => {
        if (r.sizes) return r;
        const list = byProductTitle.get((r.title || '').toLowerCase());
        return list && list.length > 0 ? { ...r, sizes: list.join('|') } : r;
      });
    }
  } else {
    const text = await file.text();
    const records = parseCsvRecords(text);
    if (records.length >= 2) {
      const headers = records[0].map((h) => h.trim());
      rows = records.slice(1).map((vals) => {
        const obj: Record<string, string> = {};
        headers.forEach((h, idx) => {
          if (h) obj[h] = vals[idx] || '';
        });
        return obj;
      });
    }
  }

  rows = mergeDuplicateTitleRows(rows);
  return {
    rows,
    detectedCurrency: detectCurrency(rows),
  };
}

/**
 * Generates and downloads an Excel (.xlsx) bulk-import template with size-based pricing.
 */
export async function downloadBulkExcelTemplate() {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();
  const sampleProducts = [
    {
      title: 'Royal Bhadohi Wool Carpet',
      categorySlug: 'modern-carpets',
      categorySlugs: 'modern-carpets|ombre-carpets|living-room-carpets|hand-tufted-carpets|wool-carpets',
      tags: 'Modern|Hand Tufted|Wool|Living Room',
      price: 20400,
      compareAtPrice: '',
      priceCurrency: 'INR',
      size: '4×6 ft',
      sizes: '4×6 ft:20400|5×8 ft:34000|6×9 ft:45900|8×10 ft:68000|9×12 ft:91800',
      psft: '850',
      material: 'NZ Wool',
      weave: 'Hand-Tufted',
      texture: 'Soft',
      pileThickness: '8/12mm',
      room: 'Living Room',
      colors: 'Brown|Beige',
      inStock: 'true',
      vendor: 'Bhadohi Looms',
      image: '',
      flatLayImage: '',
      macroImage: '',
      gallery: '',
      highlights: 'Customized|Easy Maintenance|Free Delivery',
      description: 'Hand-tufted pure New Zealand wool carpet crafted in Bhadohi.',
      careInstructions: 'Gently vacuum weekly with a brush attachment. Blot spills with lukewarm water.',
      shippingDetails: 'Dispatched in 24-48 hours with free insured delivery across India.',
      additionalInfo: 'Country of Origin: India | Net Quantity: 1 N',
    },
  ];
  const ws = XLSX.utils.json_to_sheet(sampleProducts);
  XLSX.utils.book_append_sheet(wb, ws, 'Products');
  XLSX.writeFile(wb, 'bhadohi-looms-products-template.xlsx');
}
