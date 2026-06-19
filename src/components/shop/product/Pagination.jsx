export default function Pagination({ currentPage, totalPages, onPageChange }) {
  const getPages = () => {
    if (totalPages <= 7)
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 4) return [1, 2, 3, 4, 5, "...", totalPages];
    if (currentPage >= totalPages - 3)
      return [
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    return [
      1,
      "...",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "...",
      totalPages,
    ];
  };

  return (
    <div
      style={{
        margin: "32px 0 16px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
      }}
    >
      {/* Thông tin trang */}
      <p style={{ fontSize: "13px", color: "#888", margin: 0 }}>
        Trang <strong style={{ color: "#1E1F29" }}>{currentPage}</strong> /{" "}
        {totalPages}
      </p>

      {/* Các nút */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {/* Nút đầu */}
        <button
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          style={btnStyle(false, currentPage === 1)}
          title="Trang đầu"
        >
          «
        </button>

        {/* Nút trước */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={btnStyle(false, currentPage === 1)}
          title="Trang trước"
        >
          ‹
        </button>

        {/* Số trang */}
        {getPages().map((page, idx) =>
          page === "..." ? (
            <span
              key={idx}
              style={{
                padding: "0 4px",
                color: "#aaa",
                fontSize: "16px",
                lineHeight: "36px",
              }}
            >
              …
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              style={btnStyle(page === currentPage, false)}
            >
              {page}
            </button>
          ),
        )}

        {/* Nút sau */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={btnStyle(false, currentPage === totalPages)}
          title="Trang sau"
        >
          ›
        </button>

        {/* Nút cuối */}
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          style={btnStyle(false, currentPage === totalPages)}
          title="Trang cuối"
        >
          »
        </button>
      </div>
    </div>
  );
}

function btnStyle(isActive, isDisabled) {
  return {
    minWidth: "40px",
    height: "40px",
    padding: "0 12px",
    border: isActive ? "2px solid #D10024" : "1.5px solid #ddd",
    borderRadius: "8px",
    backgroundColor: isActive ? "#D10024" : isDisabled ? "#f5f5f5" : "#fff",
    color: isActive ? "#fff" : isDisabled ? "#bbb" : "#1E1F29",
    fontWeight: isActive ? "700" : "400",
    fontSize: "14px",
    cursor: isDisabled ? "not-allowed" : "pointer",
    transition: "all 0.2s",
    boxShadow: isActive ? "0 2px 8px rgba(209,0,36,0.25)" : "none",
  };
}
