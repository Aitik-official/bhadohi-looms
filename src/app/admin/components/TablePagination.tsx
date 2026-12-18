'use client';

interface TablePaginationProps {
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function TablePagination({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: TablePaginationProps) {
  if (total === 0) return null;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * pageSize + 1;
  const end = Math.min(total, current * pageSize);

  return (
    <div className="flex items-center justify-between gap-3 flex-wrap px-4 py-3.5 border-t border-cardBorder bg-pageBg/50 text-xs sm:text-[13px]">
      <span className="text-brandMuted">
        Showing <strong className="text-brandText">{start}</strong>–
        <strong className="text-brandText">{end}</strong> of{' '}
        <strong className="text-brandText">{total}</strong>
      </span>
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <select
          aria-label="Rows per page"
          value={pageSize}
          onChange={(e) => {
            onPageSizeChange(Number(e.target.value));
            onPageChange(1);
          }}
          className="px-2 py-1.5 border border-frameBorder bg-white text-xs sm:text-[13px]"
        >
          <option value={10}>10 / page</option>
          <option value={25}>25 / page</option>
          <option value={50}>50 / page</option>
        </select>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={current <= 1}
            onClick={() => onPageChange(current - 1)}
            className="px-3 py-1.5 border border-frameBorder bg-white font-medium disabled:opacity-40 hover:bg-pageBg"
          >
            Prev
          </button>
          <span className="px-2 sm:px-2.5 font-semibold text-brandText whitespace-nowrap">
            {current} / {totalPages}
          </span>
          <button
            type="button"
            disabled={current >= totalPages}
            onClick={() => onPageChange(current + 1)}
            className="px-3 py-1.5 border border-frameBorder bg-white font-medium disabled:opacity-40 hover:bg-pageBg"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
