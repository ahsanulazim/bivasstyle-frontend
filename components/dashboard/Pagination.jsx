"use client";

import { LuChevronLeft, LuChevronRight } from "react-icons/lu";

const getPageNumbers = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];

  if (currentPage > 3) {
    pages.push("ellipsis-start");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis-end");
  }

  pages.push(totalPages);

  return pages;
};

const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  totalItems,
  pageSize = 10,
  hasNextPage,
  hasPrevPage,
  isFetching = false,
  isPlaceholderData = false,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  itemLabel = "items",
  compact = false,
  className = "",
}) => {
  const safeTotalPages = Math.max(1, Number(totalPages) || 1);
  const safeCurrentPage = Math.min(
    Math.max(1, Number(currentPage) || 1),
    safeTotalPages,
  );
  const hasTotalItems = typeof totalItems === "number";

  if (hasTotalItems && totalItems === 0) {
    return null;
  }

  const minOption = Math.min(...pageSizeOptions);
  const showPageSizeSelector =
    Boolean(onPageSizeChange) &&
    (!hasTotalItems || totalItems > minOption || safeTotalPages > 1);

  if (safeTotalPages <= 1 && !showPageSizeSelector) {
    return null;
  }

  const startItem = hasTotalItems
    ? (safeCurrentPage - 1) * pageSize + 1
    : null;
  const endItem = hasTotalItems
    ? Math.min(safeCurrentPage * pageSize, totalItems)
    : null;

  const canGoPrev =
    hasPrevPage !== undefined ? Boolean(hasPrevPage) : safeCurrentPage > 1;
  const canGoNext =
    !isPlaceholderData &&
    (hasNextPage !== undefined
      ? Boolean(hasNextPage)
      : safeCurrentPage < safeTotalPages);

  const pageNumbers = getPageNumbers(safeCurrentPage, safeTotalPages);

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 ${
        compact ? "pt-3" : "mt-4 pt-3"
      } ${className}`}
    >
      {/* Left: Range summary, per-page selector & background fetch indicator */}
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-base-content/70">
        {hasTotalItems ? (
          <span>
            Showing{" "}
            <span className="font-semibold text-base-content">
              {startItem}–{endItem}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-base-content">
              {totalItems}
            </span>{" "}
            {itemLabel}
          </span>
        ) : (
          <span>
            Page{" "}
            <span className="font-semibold text-base-content">
              {safeCurrentPage}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-base-content">
              {safeTotalPages}
            </span>
          </span>
        )}

        {showPageSizeSelector && (
          <label className="inline-flex items-center gap-1.5">
            <span className="opacity-70">Per page:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="select select-xs select-bordered bg-base-100 rounded-lg font-medium"
              aria-label="Items per page"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}

        {isFetching && (
          <span
            className="inline-flex items-center gap-1 text-[11px] text-main font-medium"
            aria-live="polite"
          >
            <span className="loading loading-spinner loading-xs" />
            Updating...
          </span>
        )}
      </div>

      {/* Right: Page buttons */}
      {safeTotalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="join border border-base-300 bg-base-100 rounded-lg"
        >
          <button
            type="button"
            onClick={() => onPageChange?.(safeCurrentPage - 1)}
            disabled={!canGoPrev}
            className={`join-item btn ${compact ? "btn-xs" : "btn-sm"} btn-ghost`}
            aria-label="Previous page"
            title="Previous page"
          >
            <LuChevronLeft className="size-4" />
          </button>

          {pageNumbers.map((item) =>
            typeof item === "string" ? (
              <span
                key={item}
                className={`join-item btn ${compact ? "btn-xs" : "btn-sm"} btn-ghost btn-disabled pointer-events-none`}
              >
                &hellip;
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange?.(item)}
                disabled={isPlaceholderData && item !== safeCurrentPage}
                aria-current={item === safeCurrentPage ? "page" : undefined}
                className={`join-item btn ${compact ? "btn-xs" : "btn-sm"} ${
                  item === safeCurrentPage ? "btn-main" : "btn-ghost"
                }`}
              >
                {item}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() => onPageChange?.(safeCurrentPage + 1)}
            disabled={!canGoNext}
            className={`join-item btn ${compact ? "btn-xs" : "btn-sm"} btn-ghost`}
            aria-label="Next page"
            title="Next page"
          >
            <LuChevronRight className="size-4" />
          </button>
        </nav>
      )}
    </div>
  );
};

export default Pagination;
