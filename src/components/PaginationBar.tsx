'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationBarProps {
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
  itemLabel?: string;
}

/**
 * Clean storefront pagination bar. Automatically hides when items fit on a single page.
 */
export function PaginationBar({
  total,
  page,
  pageSize,
  onPageChange,
  itemLabel = 'items',
}: PaginationBarProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize || totalPages <= 1) return null;

  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * pageSize + 1;
  const end = Math.min(total, current * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-cardBorder text-xs">
      <span className="text-brandMuted">
        Showing <strong className="text-brandText">{start}</strong>–
        <strong className="text-brandText">{end}</strong> of{' '}
        <strong className="text-brandText">{total}</strong> {itemLabel}
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={current <= 1}
          onClick={() => onPageChange(current - 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 border border-frameBorder bg-white text-brandText font-medium rounded-[2px] hover:border-accent disabled:opacity-40"
        >
          <ChevronLeft size={14} /> Prev
        </button>
        <span className="px-2.5 font-semibold text-brandText whitespace-nowrap">
          Page {current} / {totalPages}
        </span>
        <button
          type="button"
          disabled={current >= totalPages}
          onClick={() => onPageChange(current + 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 border border-frameBorder bg-white text-brandText font-medium rounded-[2px] hover:border-accent disabled:opacity-40"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
