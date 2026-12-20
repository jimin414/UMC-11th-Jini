
type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export default function Pagination({
  page,
  totalPages,
  onPageChange,
}: PaginationProps) {
  const visiblePages = Array.from(
    { length: Math.min(5, totalPages) },
    (_, index) => {
      const startPage = Math.max(
        1,
        Math.min(page - 2, totalPages - 4)
      );

      return startPage + index;
    }
  );

  return (
    <nav
      className="mt-10 flex items-center justify-center gap-3"
      aria-label="페이지 이동"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="flex h-8 w-8 items-center justify-center disabled:opacity-30"
      >
        <img
          src="/icons/chevron-left.svg"
          alt="이전 페이지"
          className="h-4 w-4"
        />
      </button>

      {visiblePages.map((pageNumber) => (
        <button
          key={pageNumber}
          type="button"
          onClick={() => onPageChange(pageNumber)}
          aria-current={
            page === pageNumber ? "page" : undefined
          }
          className={`flex h-8 w-8 items-center justify-center rounded-[6px] text-sm ${
            page === pageNumber
              ? "bg-[#17181c] font-bold text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          {pageNumber}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="flex h-8 w-8 items-center justify-center disabled:opacity-30"
      >
        <img
          src="/icons/chevron-right.svg"
          alt="다음 페이지"
          className="h-4 w-4"
        />
      </button>
    </nav>
  );
}
