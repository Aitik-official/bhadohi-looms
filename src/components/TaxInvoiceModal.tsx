'use client';

import React from 'react';
import { Printer, X } from 'lucide-react';
import { DEFAULT_COMMERCE_CONFIG, DEFAULT_FOOTER, type CommerceConfig, type SiteMediaData } from '@/data/catalog';

export interface InvoiceOrderItem {
  title: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
}

export interface InvoiceOrderData {
  _id: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress?: string;
  paymentMethod?: string;
  promoCode?: string;
  discountAmount?: number;
  codFee?: number;
  gstRate?: number;
  taxAmount?: number;
  orderNote?: string;
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  subtotal: number;
  currency: string;
  status: string;
  createdAt: string;
  items: InvoiceOrderItem[];
}

interface TaxInvoiceModalProps {
  order: InvoiceOrderData;
  siteMedia?: SiteMediaData;
  commerceConfig?: CommerceConfig;
  buyerFallbackName?: string;
  buyerFallbackEmail?: string;
  buyerFallbackPhone?: string;
  buyerGstin?: string;
  onClose: () => void;
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return `${TENS[t]}${o ? ` ${ONES[o]}` : ''}`.trim();
}

function threeDigitsToWords(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  const hPart = h > 0 ? `${ONES[h]} Hundred` : '';
  const rPart = rem > 0 ? twoDigitsToWords(rem) : '';
  return [hPart, rPart].filter(Boolean).join(' ').trim();
}

function amountToWords(amount: number, currency: string): string {
  const rounded = Math.max(0, Math.round(amount));
  if (rounded === 0) return `${currency} Zero Only`;

  const crore = Math.floor(rounded / 10_000_000);
  const lakh = Math.floor((rounded % 10_000_000) / 100_000);
  const thousand = Math.floor((rounded % 100_000) / 1_000);
  const rest = rounded % 1_000;

  const parts: string[] = [];
  if (crore > 0) parts.push(`${threeDigitsToWords(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
  if (rest > 0) parts.push(threeDigitsToWords(rest));

  const unitLabel = currency === 'INR' ? 'INR' : currency;
  return `${unitLabel} ${parts.join(' ')} Only`;
}

function formatInvoiceDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function derivePlaceOfSupply(shippingAddress: string, defaultState = 'Uttar Pradesh'): string {
  const upper = shippingAddress.toUpperCase();
  const indianStates = [
    'UTTAR PRADESH',
    'MAHARASHTRA',
    'DELHI',
    'KARNATAKA',
    'TAMIL NADU',
    'GUJARAT',
    'RAJASTHAN',
    'TELANGANA',
    'WEST BENGAL',
    'HARYANA',
    'PUNJAB',
    'KERALA',
    'MADHYA PRADESH',
    'BIHAR',
    'ODISHA',
    'ASSAM',
    'GOA',
    'JHARKHAND',
    'CHHATTISGARH',
    'UTTARAKHAND',
    'HIMACHAL PRADESH',
    'CHANDIGARH',
  ];
  for (const st of indianStates) {
    if (upper.includes(st)) {
      return st
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase());
    }
  }
  return defaultState;
}

export function TaxInvoiceModal({
  order,
  siteMedia,
  commerceConfig = DEFAULT_COMMERCE_CONFIG,
  buyerFallbackName,
  buyerFallbackEmail,
  buyerFallbackPhone,
  buyerGstin,
  onClose,
}: TaxInvoiceModalProps) {
  const brandName = siteMedia?.branding?.brandName || 'Bhadohi Looms';
  const logoUrl = siteMedia?.branding?.logoUrl || '/logo.svg';
  const sellerPhone = siteMedia?.footer?.phone || DEFAULT_FOOTER.phone;
  const sellerEmail = siteMedia?.footer?.email || DEFAULT_FOOTER.email;
  const sellerAddress = siteMedia?.footer?.address || DEFAULT_FOOTER.address;
  const storeGstin = (commerceConfig?.storeGstin || '').trim();
  const sellerPan = storeGstin.length >= 12 ? storeGstin.slice(2, 12) : '';
  const sellerStateCode = storeGstin.length >= 2 ? storeGstin.slice(0, 2) : '09';

  const buyerName = order.customerName || buyerFallbackName || 'Valued Customer';
  const buyerEmail = order.customerEmail || buyerFallbackEmail || '';
  const buyerPhone = order.customerPhone || buyerFallbackPhone || '';
  const shippingAddr = order.shippingAddress || 'Address on file';
  const placeOfSupply = derivePlaceOfSupply(shippingAddr);
  const isIntraStateUp = placeOfSupply.toUpperCase() === 'UTTAR PRADESH' && sellerStateCode === '09';

  const createdDate = new Date(order.createdAt);
  const fyStart =
    createdDate.getMonth() >= 3 ? createdDate.getFullYear() % 100 : (createdDate.getFullYear() - 1) % 100;
  const fyStr = `${String(fyStart).padStart(2, '0')}-${String((fyStart + 1) % 100).padStart(2, '0')}`;
  const orderNumber = `BL-${order._id.slice(-8).toUpperCase()}`;
  const invoiceNumber = `INV/${fyStr}/${order._id.slice(-6).toUpperCase()}`;

  const totalUnits = order.items.reduce((s, it) => s + (it.quantity || 1), 0);
  const itemsGrossSum = order.items.reduce((s, it) => s + it.price * it.quantity, 0);
  const discountAmt = Math.max(0, order.discountAmount || 0);
  const codFeeAmt = Math.max(0, order.codFee || 0);
  const gstRate = Math.max(0, order.gstRate || 0);
  const taxAmt = Math.max(0, order.taxAmount || 0);
  const netBeforeTaxAndFees = Math.max(0, itemsGrossSum - discountAmt);
  const inferredShipping = Math.max(
    0,
    Math.round(order.subtotal - (netBeforeTaxAndFees + codFeeAmt + taxAmt))
  );

  const fmtAmt = (val: number) =>
    `${order.currency} ${val.toLocaleString('en-IN', {
      minimumFractionDigits: order.currency === 'INR' ? 0 : 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div
      className="fixed inset-0 bg-black/65 z-50 flex items-center justify-center p-2 sm:p-4 print:static print:inset-auto print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="invoice-sheet bg-white text-[#111111] max-w-[820px] w-full max-h-[92vh] overflow-y-auto p-4 sm:p-7 shadow-2xl border border-neutral-300 print:shadow-none print:border-0 print:max-h-none print:max-w-none print:w-full print:p-0"
      >
        {/* Top Action Controls (Hidden on Print) */}
        <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-neutral-200 print:hidden">
          <span className="text-xs font-semibold text-brandMuted">
            Amazon-Style GST Tax Invoice Preview
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary py-1.5 px-4 text-xs"
            >
              <Printer size={14} /> Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-brandMuted hover:text-brandText border border-cardBorder rounded-[2px]"
              aria-label="Close invoice"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Amazon-Style Invoice Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b-2 border-neutral-900">
          <div className="flex items-center gap-3">
            <img src={logoUrl} alt={brandName} className="h-9 sm:h-11 w-auto object-contain" />
          </div>
          <div className="text-left sm:text-right">
            <h2 className="text-sm sm:text-base font-bold text-neutral-900 leading-tight">
              Tax Invoice / Bill of Supply / Cash Memo
            </h2>
            <p className="text-[11px] text-neutral-600">(Original for Recipient)</p>
          </div>
        </div>

        {/* Two-Column Sold By + Billing / Shipping Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3.5 text-[11px] leading-[1.45] border-b border-neutral-400">
          {/* Sold By */}
          <div className="space-y-1 pr-2">
            <p className="font-bold text-neutral-900 uppercase tracking-wide text-[10px]">
              Sold By :
            </p>
            <p className="font-bold text-xs text-neutral-900 uppercase">{brandName}</p>
            <p className="text-neutral-700">{sellerAddress}</p>
            <p className="text-neutral-700">
              Ph: {sellerPhone} &bull; {sellerEmail}
            </p>
            <div className="pt-1 space-y-0.5 font-medium text-neutral-900">
              {sellerPan && (
                <p>
                  <strong>PAN No:</strong> <span className="font-mono">{sellerPan}</span>
                </p>
              )}
              {storeGstin && (
                <p>
                  <strong>GST Registration No:</strong>{' '}
                  <span className="font-mono">{storeGstin}</span>
                </p>
              )}
              <p>
                <strong>State / UT Code:</strong> {sellerStateCode}
              </p>
            </div>
          </div>

          {/* Billing / Shipping & Order Details */}
          <div className="space-y-2.5 sm:text-right">
            <div>
              <p className="font-bold text-neutral-900 uppercase tracking-wide text-[10px]">
                Billing &amp; Shipping Address :
              </p>
              <p className="font-bold text-xs text-neutral-900">{buyerName}</p>
              <p className="text-neutral-700">{shippingAddr}</p>
              {buyerPhone && <p className="text-neutral-700">Ph: {buyerPhone}</p>}
              {buyerEmail && <p className="text-neutral-700 break-all">{buyerEmail}</p>}
              {buyerGstin && (
                <p className="font-medium text-neutral-900 mt-0.5">
                  <strong>Buyer GSTIN:</strong> <span className="font-mono">{buyerGstin}</span>
                </p>
              )}
              <p className="text-neutral-800 mt-0.5">
                <strong>Place of Supply / Delivery:</strong> {placeOfSupply}
              </p>
            </div>
          </div>
        </div>

        {/* Order & Invoice Metadata Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-2.5 px-2.5 bg-neutral-100/80 border-b border-neutral-400 text-[11px]">
          <div>
            <span className="block text-[10px] font-bold uppercase text-neutral-500">
              Order Number
            </span>
            <strong className="font-mono text-neutral-900">{orderNumber}</strong>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-neutral-500">
              Order Date
            </span>
            <strong className="text-neutral-900">{formatInvoiceDate(order.createdAt)}</strong>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-neutral-500">
              Invoice Number
            </span>
            <strong className="font-mono text-neutral-900">{invoiceNumber}</strong>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-neutral-500">
              Invoice Date
            </span>
            <strong className="text-neutral-900">{formatInvoiceDate(order.createdAt)}</strong>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-neutral-500">
              Payment Mode
            </span>
            <strong className="uppercase text-neutral-900">{order.paymentMethod || 'COD'}</strong>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-neutral-500">
              Order Status
            </span>
            <strong className="uppercase text-neutral-900">{order.status}</strong>
          </div>
          {order.trackingNumber && (
            <div className="col-span-2">
              <span className="block text-[10px] font-bold uppercase text-neutral-500">
                Dispatch / Tracking AWB
              </span>
              <strong className="font-mono text-neutral-900">
                {order.courierName ? `${order.courierName} · ` : ''}
                {order.trackingNumber}
              </strong>
            </div>
          )}
        </div>

        {/* Amazon-Style Boxed Item Table */}
        <div className="overflow-x-auto mt-3">
          <table className="w-full min-w-[560px] text-[11px] border-collapse border border-neutral-800">
            <thead>
              <tr className="bg-neutral-200/80 text-neutral-900 border-b border-neutral-800">
                <th className="py-2 px-2 text-center border-r border-neutral-400 w-10">Sl. No</th>
                <th className="py-2 px-2 text-left border-r border-neutral-400">
                  Description / HSN
                </th>
                <th className="py-2 px-2 text-right border-r border-neutral-400">Unit Price</th>
                <th className="py-2 px-2 text-center border-r border-neutral-400 w-12">Qty</th>
                <th className="py-2 px-2 text-right border-r border-neutral-400">Net Amount</th>
                <th className="py-2 px-2 text-center border-r border-neutral-400">Tax Rate</th>
                <th className="py-2 px-2 text-center border-r border-neutral-400">Tax Type</th>
                <th className="py-2 px-2 text-right border-r border-neutral-400">Tax Amount</th>
                <th className="py-2 px-2 text-right">Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((it, idx) => {
                const lineNet = it.price * it.quantity;
                const lineShare = itemsGrossSum > 0 ? lineNet / itemsGrossSum : 0;
                const lineTax = taxAmt > 0 ? Math.round(taxAmt * lineShare * 100) / 100 : 0;
                const lineTotal = lineNet + lineTax;
                return (
                  <tr key={idx} className="border-b border-neutral-300 align-top">
                    <td className="py-2 px-2 text-center border-r border-neutral-300">{idx + 1}</td>
                    <td className="py-2 px-2 border-r border-neutral-300">
                      <strong className="block text-neutral-900">{it.title}</strong>
                      <span className="text-[10px] text-neutral-600 block">
                        Variant: {it.size} &bull; {it.color} &bull; HSN: 5702
                      </span>
                    </td>
                    <td className="py-2 px-2 text-right border-r border-neutral-300 whitespace-nowrap">
                      {fmtAmt(it.price)}
                    </td>
                    <td className="py-2 px-2 text-center border-r border-neutral-300">
                      {it.quantity}
                    </td>
                    <td className="py-2 px-2 text-right border-r border-neutral-300 whitespace-nowrap">
                      {fmtAmt(lineNet)}
                    </td>
                    <td className="py-2 px-2 text-center border-r border-neutral-300 whitespace-nowrap">
                      {gstRate > 0
                        ? isIntraStateUp
                          ? `${gstRate / 2}% + ${gstRate / 2}%`
                          : `${gstRate}%`
                        : '0%'}
                    </td>
                    <td className="py-2 px-2 text-center border-r border-neutral-300 whitespace-nowrap">
                      {gstRate > 0 ? (isIntraStateUp ? 'CGST/SGST' : 'IGST') : '—'}
                    </td>
                    <td className="py-2 px-2 text-right border-r border-neutral-300 whitespace-nowrap">
                      {fmtAmt(lineTax)}
                    </td>
                    <td className="py-2 px-2 text-right font-semibold whitespace-nowrap">
                      {fmtAmt(lineTotal)}
                    </td>
                  </tr>
                );
              })}

              {/* Shipping Charge Row */}
              <tr className="border-b border-neutral-300 bg-neutral-50/70">
                <td className="py-1.5 px-2 text-center border-r border-neutral-300">&mdash;</td>
                <td className="py-1.5 px-2 border-r border-neutral-300 font-medium">
                  Insured Express Shipping &amp; Packaging
                </td>
                <td className="py-1.5 px-2 text-right border-r border-neutral-300">
                  {inferredShipping > 0 ? fmtAmt(inferredShipping) : 'Free'}
                </td>
                <td className="py-1.5 px-2 text-center border-r border-neutral-300">1</td>
                <td className="py-1.5 px-2 text-right border-r border-neutral-300">
                  {inferredShipping > 0 ? fmtAmt(inferredShipping) : 'Free'}
                </td>
                <td className="py-1.5 px-2 text-center border-r border-neutral-300">0%</td>
                <td className="py-1.5 px-2 text-center border-r border-neutral-300">&mdash;</td>
                <td className="py-1.5 px-2 text-right border-r border-neutral-300">
                  {fmtAmt(0)}
                </td>
                <td className="py-1.5 px-2 text-right font-semibold">
                  {inferredShipping > 0 ? fmtAmt(inferredShipping) : 'Free'}
                </td>
              </tr>

              {/* COD Fee Row */}
              {codFeeAmt > 0 && (
                <tr className="border-b border-neutral-300 bg-neutral-50/70">
                  <td className="py-1.5 px-2 text-center border-r border-neutral-300">&mdash;</td>
                  <td className="py-1.5 px-2 border-r border-neutral-300 font-medium">
                    Carrier COD Handling Fee
                  </td>
                  <td className="py-1.5 px-2 text-right border-r border-neutral-300">
                    {fmtAmt(codFeeAmt)}
                  </td>
                  <td className="py-1.5 px-2 text-center border-r border-neutral-300">1</td>
                  <td className="py-1.5 px-2 text-right border-r border-neutral-300">
                    {fmtAmt(codFeeAmt)}
                  </td>
                  <td className="py-1.5 px-2 text-center border-r border-neutral-300">&mdash;</td>
                  <td className="py-1.5 px-2 text-center border-r border-neutral-300">&mdash;</td>
                  <td className="py-1.5 px-2 text-right border-r border-neutral-300">
                    {fmtAmt(0)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-semibold">{fmtAmt(codFeeAmt)}</td>
                </tr>
              )}

              {/* Promo Discount Row */}
              {discountAmt > 0 && (
                <tr className="border-b border-neutral-300 text-emerald-800 bg-emerald-50/30">
                  <td className="py-1.5 px-2 text-center border-r border-neutral-300">&mdash;</td>
                  <td className="py-1.5 px-2 border-r border-neutral-300 font-medium">
                    Promotional Discount {order.promoCode ? `(${order.promoCode})` : ''}
                  </td>
                  <td className="py-1.5 px-2 text-right border-r border-neutral-300">&mdash;</td>
                  <td className="py-1.5 px-2 text-center border-r border-neutral-300">&mdash;</td>
                  <td className="py-1.5 px-2 text-right border-r border-neutral-300">
                    -{fmtAmt(discountAmt)}
                  </td>
                  <td className="py-1.5 px-2 text-center border-r border-neutral-300">&mdash;</td>
                  <td className="py-1.5 px-2 text-center border-r border-neutral-300">&mdash;</td>
                  <td className="py-1.5 px-2 text-right border-r border-neutral-300">&mdash;</td>
                  <td className="py-1.5 px-2 text-right font-semibold">-{fmtAmt(discountAmt)}</td>
                </tr>
              )}

              {/* Bold TOTAL Row */}
              <tr className="bg-neutral-200/70 font-bold text-neutral-900 border-t-2 border-neutral-800">
                <td colSpan={3} className="py-2 px-2 text-left border-r border-neutral-400">
                  TOTAL ({totalUnits} {totalUnits === 1 ? 'Unit' : 'Units'}):
                </td>
                <td className="py-2 px-2 text-center border-r border-neutral-400">{totalUnits}</td>
                <td className="py-2 px-2 text-right border-r border-neutral-400 whitespace-nowrap">
                  {fmtAmt(netBeforeTaxAndFees)}
                </td>
                <td colSpan={2} className="py-2 px-2 text-center border-r border-neutral-400">
                  {gstRate > 0 ? `GST @ ${gstRate}%` : 'Tax'}
                </td>
                <td className="py-2 px-2 text-right border-r border-neutral-400 whitespace-nowrap">
                  {fmtAmt(taxAmt)}
                </td>
                <td className="py-2 px-2 text-right text-xs sm:text-sm whitespace-nowrap">
                  {fmtAmt(order.subtotal)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Amount in Words + Reverse Charge + Signatory Box */}
        <div className="border-x border-b border-neutral-800 text-[11px]">
          <div className="p-2.5 border-b border-neutral-400 bg-neutral-50/50">
            <strong className="block text-[10px] uppercase text-neutral-600">
              Amount in Words :
            </strong>
            <strong className="text-neutral-900">
              {amountToWords(order.subtotal, order.currency)}
            </strong>
          </div>
          <div className="px-2.5 py-1.5 border-b border-neutral-400 text-[10.5px] text-neutral-700">
            Whether tax is payable under reverse charge &mdash; <strong>No</strong>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2">
            <div className="p-3 sm:border-r border-neutral-400 space-y-1.5">
              {order.orderNote && (
                <p className="text-[10.5px] bg-neutral-100 border border-neutral-300 p-1.5">
                  <strong>Order Note:</strong> {order.orderNote}
                </p>
              )}
              <p className="font-bold text-[10px] uppercase text-neutral-700">Declaration</p>
              <p className="text-[10.5px] text-neutral-600 leading-snug">
                We declare that this invoice shows the actual price of the carpets/goods described
                and that all particulars are true and correct.
              </p>
              <p className="text-[10px] font-bold text-neutral-800 pt-1">
                SUBJECT TO BHADOHI (UTTAR PRADESH) JURISDICTION
              </p>
            </div>
            <div className="p-3 flex flex-col justify-between items-start sm:items-end text-left sm:text-right border-t sm:border-t-0 border-neutral-400 min-h-[104px]">
              <strong className="text-xs text-neutral-900 uppercase">For {brandName}</strong>
              <div className="my-2 px-3 py-1 border border-dashed border-neutral-500 text-[10px] font-mono text-neutral-600 uppercase">
                Digitally Verified Dispatch Slip
              </div>
              <span className="text-[10.5px] font-semibold text-neutral-800">
                Authorized Signatory
              </span>
            </div>
          </div>
        </div>

        <p className="text-[10px] text-neutral-500 text-center mt-2.5">
          This is a Computer Generated Invoice &bull; {brandName} &bull; {sellerEmail}
        </p>

        <div className="flex justify-end gap-2 mt-4 print:hidden">
          <button type="button" onClick={onClose} className="btn-outline py-2 px-4 text-xs">
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary py-2 px-5 text-xs"
          >
            <Printer size={14} /> Print Invoice
          </button>
        </div>
      </div>
    </div>
  );
}
