import React from "react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  const goTo = (page: number) => {
    if (page < 1 || page > totalPages) return;
    onPageChange(page);
  };

  const renderPages = () => {
    const pages: number[] = [];
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, currentPage + 2);
    for (let p = start; p <= end; p += 1) pages.push(p);
    return pages;
  };

  return (
    <nav
      className="flex items-center justify-center gap-2"
      aria-label="Pagination"
    >
      <button
        type="button"
        onClick={() => goTo(currentPage - 1)}
        disabled={!canPrev}
        className={`px-3 py-1.5 rounded border text-sm ${
          canPrev
            ? "bg-white hover:bg-gray-50 border-gray-300"
            : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
        }`}
      >
        前へ
      </button>
      {renderPages().map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => goTo(p)}
          className={`px-3 py-1.5 rounded border text-sm ${
            p === currentPage
              ? "bg-green-600 text-white border-green-600"
              : "bg-white hover:bg-gray-50 border-gray-300"
          }`}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        onClick={() => goTo(currentPage + 1)}
        disabled={!canNext}
        className={`px-3 py-1.5 rounded border text-sm ${
          canNext
            ? "bg-white hover:bg-gray-50 border-gray-300"
            : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
        }`}
      >
        次へ
      </button>
    </nav>
  );
};

export default Pagination;
