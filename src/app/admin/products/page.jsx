"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

const PER_PAGE = 8;

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const router = useRouter();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`);
      if (!res.ok) throw new Error(`Server lỗi: ${res.status}`);
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Bạn chắc chắn muốn xóa?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/products/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );

      if (res.ok) {
        alert("Đã xóa sản phẩm!");
        fetchProducts();
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.message || `Xóa thất bại (lỗi ${res.status})`);
      }
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra khi xóa sản phẩm.");
    }
  };

  // --- Phân trang ---
  const totalPages = Math.ceil(products.length / PER_PAGE);
  const start = (currentPage - 1) * PER_PAGE;
  const currentProducts = products.slice(start, start + PER_PAGE);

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

  const goTo = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  if (loading) return <div>Đang tải...</div>;
  if (error) return <div style={{ color: "red" }}>Lỗi: {error}</div>;

  return (
    <div style={{ padding: "20px" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <div>
          <h2 style={{ margin: 0 }}>⚙️ Quản Lý Sản Phẩm</h2>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#888" }}>
            Tổng <strong>{products.length}</strong> sản phẩm — trang{" "}
            <strong>{currentPage}</strong> / {totalPages}
          </p>
        </div>
        <button
          onClick={() => router.push("/admin/products/create")}
          style={{
            padding: "10px 20px",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          + Thêm sản phẩm mới
        </button>
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr
              style={{
                backgroundColor: "#f8f9fa",
                borderBottom: "2px solid #dee2e6",
              }}
            >
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Hình ảnh</th>
              <th style={thStyle}>Tên sản phẩm</th>
              <th style={thStyle}>Giá</th>
              <th style={thStyle}>Số lượng</th>
              <th style={thStyle}>Trạng thái</th>
              <th style={thStyle}>Mô tả</th>
              <th style={thStyle}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {currentProducts.map((product) => (
              <tr
                key={product.id}
                style={{ borderBottom: "1px solid #eee" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = "#fafafa")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "")
                }
              >
                <td style={{ ...tdStyle, color: "#888", fontSize: "13px" }}>
                  {product.id}
                </td>
                <td style={tdStyle}>
                  <img
                    src={
                      product.image?.startsWith("http")
                        ? product.image
                        : `${process.env.NEXT_PUBLIC_IMAGES_URL}${product.image}`
                    }
                    alt="Ảnh"
                    style={{
                      width: "50px",
                      height: "50px",
                      objectFit: "cover",
                      borderRadius: "6px",
                    }}
                    onError={(e) => (e.target.src = "/placeholder.png")}
                  />
                </td>
                <td style={{ ...tdStyle, fontWeight: "600" }}>
                  {product.product_name || "Chưa có tên"}
                </td>
                <td style={{ ...tdStyle, color: "#D10024", fontWeight: "600" }}>
                  {Number(product.price).toLocaleString("vi-VN")} đ
                </td>

                {/* Số lượng */}
                <td style={tdStyle}>{product.qty ?? 0}</td>

                {/* Trạng thái: status = 1 (Hoạt động) | 0 (Ngừng bán) */}
                <td style={tdStyle}>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: "12px",
                      fontSize: "12px",
                      fontWeight: "600",
                      backgroundColor:
                        Number(product.status) === 1 ? "#e6f4ea" : "#fdecea",
                      color:
                        Number(product.status) === 1 ? "#1e7e34" : "#D10024",
                    }}
                  >
                    {Number(product.status) === 1 ? "Hoạt động" : "Ngừng bán"}
                  </span>
                </td>

                {/* Mô tả */}
                <td style={{ ...tdStyle, maxWidth: "220px" }}>
                  <span
                    title={product.description}
                    style={{
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      fontSize: "13px",
                      color: "#555",
                    }}
                  >
                    {product.description || "—"}
                  </span>
                </td>

                <td style={tdStyle}>
                  <button
                    onClick={() =>
                      router.push(`/admin/products/edit/${product.id}`)
                    }
                    style={editBtnStyle}
                  >
                    ✏️ Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    style={deleteBtnStyle}
                  >
                    🗑️ Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Phân trang */}
      {totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "6px",
            marginTop: "24px",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={() => goTo(1)}
            disabled={currentPage === 1}
            style={pgBtn(false, currentPage === 1)}
          >
            «
          </button>
          <button
            onClick={() => goTo(currentPage - 1)}
            disabled={currentPage === 1}
            style={pgBtn(false, currentPage === 1)}
          >
            ‹
          </button>

          {getPages().map((page, idx) =>
            page === "..." ? (
              <span key={idx} style={{ padding: "0 4px", color: "#aaa" }}>
                …
              </span>
            ) : (
              <button
                key={page}
                onClick={() => goTo(page)}
                style={pgBtn(page === currentPage, false)}
              >
                {page}
              </button>
            ),
          )}

          <button
            onClick={() => goTo(currentPage + 1)}
            disabled={currentPage === totalPages}
            style={pgBtn(false, currentPage === totalPages)}
          >
            ›
          </button>
          <button
            onClick={() => goTo(totalPages)}
            disabled={currentPage === totalPages}
            style={pgBtn(false, currentPage === totalPages)}
          >
            »
          </button>
        </div>
      )}
    </div>
  );
}

// --- Styles ---
const thStyle = {
  padding: "12px 10px",
  textAlign: "left",
  fontSize: "13px",
  color: "#555",
  fontWeight: "600",
};
const tdStyle = { padding: "12px 10px" };

const editBtnStyle = {
  marginRight: "8px",
  padding: "6px 12px",
  fontSize: "13px",
  backgroundColor: "#e8f4fd",
  color: "#1a73e8",
  border: "1px solid #c5dff8",
  borderRadius: "6px",
  cursor: "pointer",
};
const deleteBtnStyle = {
  padding: "6px 12px",
  fontSize: "13px",
  backgroundColor: "#fdecea",
  color: "#D10024",
  border: "1px solid #f5c6c6",
  borderRadius: "6px",
  cursor: "pointer",
};

const pgBtn = (isActive, isDisabled) => ({
  minWidth: "38px",
  height: "38px",
  padding: "0 10px",
  border: isActive ? "2px solid #1a73e8" : "1px solid #ddd",
  borderRadius: "8px",
  backgroundColor: isActive ? "#1a73e8" : isDisabled ? "#f5f5f5" : "#fff",
  color: isActive ? "#fff" : isDisabled ? "#bbb" : "#333",
  fontWeight: isActive ? "700" : "400",
  fontSize: "14px",
  cursor: isDisabled ? "not-allowed" : "pointer",
  boxShadow: isActive ? "0 2px 6px rgba(26,115,232,0.3)" : "none",
  transition: "all 0.2s",
});
