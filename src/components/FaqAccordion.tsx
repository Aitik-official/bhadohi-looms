'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { DEFAULT_POLICIES, PolicyFaqItem } from '@/data/catalog';

const DEFAULT_FAQ_ITEMS: PolicyFaqItem[] =
  DEFAULT_POLICIES.find((p) => p.slug === 'faqs')?.faqItems || [];

export function FaqAccordion({ items = DEFAULT_FAQ_ITEMS }: { items?: PolicyFaqItem[] }) {
  const faqList = items && items.length > 0 ? items : DEFAULT_FAQ_ITEMS;
  const categories = useMemo(() => {
    const uniq = Array.from(new Set(faqList.map((i) => i.category).filter(Boolean)));
    return ['All', ...uniq];
  }, [faqList]);

  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqList.filter((item) => {
      if (selectedCat !== 'All' && item.category !== selectedCat) return false;
      if (!q) return true;
      return item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
    });
  }, [faqList, selectedCat, query]);

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white border border-cardBorder p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2 border border-frameBorder px-3 py-2 bg-pageBg/40">
          <Search size={15} className="text-brandMuted shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpenIndex(0);
            }}
            placeholder="Search questions (delivery, wool care, custom sizes, returns...)"
            className="w-full bg-transparent text-xs sm:text-sm outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCat(cat);
                setOpenIndex(0);
              }}
              className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${
                selectedCat === cat
                  ? 'bg-accent text-white border-accent'
                  : 'bg-white text-brandText border-frameBorder hover:bg-pageBg'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-cardBorder p-5 sm:p-8 text-center text-sm text-brandMuted">
          No matching questions found. Try another keyword or reach out via Contact Us.
        </div>
      ) : (
        <div className="bg-white border border-cardBorder divide-y divide-[#f0ece6]">
          {filtered.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={`${item.q}-${idx}`}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-pageBg/50 transition-colors"
                >
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-accent mb-0.5">
                      {item.category}
                    </span>
                    <strong className="text-sm sm:text-base font-bold text-brandText">
                      {item.q}
                    </strong>
                  </div>
                  <ChevronDown
                    size={16}
                    className={`shrink-0 text-brandMuted transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-accent' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-brandMuted leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
