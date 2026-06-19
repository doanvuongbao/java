"use client";
import { useState, useEffect } from "react";
import categoryServices from "@/services/categoryServices";

const PER_PAGE = 8;

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Form thêm/sửa
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null); // null = thêm mới
  const [formName, setFormName] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`);
      const json = await res.json();
      console.log("RAW JSON:", json);
      const list = Array.isArray(json)
        ? json
        : json.categories || json.data || [];
      console.log("item[0]:", list[0]);
      setCategories(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditItem(null);
    setFormName("");
    setShowForm(true);
  };

  const openEdit = (cat) => {
    setEditItem(cat);
    setFormName(cat.category_name || "");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditItem(null);
    setFormName("");
  };

  const handleSubmit = async () => {
    if (!formName.trim()) return alert("Vui lòng nhập tên danh mục!");
    try {
      setFormLoading(true);
      if (editItem) {
        await categoryServices.update(editItem.id, { category_name: formName });
        alert("Đã cập nhật!");
      } else {
        await categoryServices.create({ category_name: formName });
        alert("Đã thêm!");
      }
      closeForm();
      fetchCategories();
    } catch (err) {
      alert("Lỗi: " + err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Xóa danh mục "${name}"?`)) return;
    try {
      await categoryServices.delete(id);
      alert("Đã xóa!");
      fetchCategories();
    } catch (err) {
      alert("Lỗi: " + err.message);
    }
  };

  // Phân trang
  const totalPages = Math.ceil(categories.length / PER_PAGE);
  const start = (currentPage - 1) * PER_PAGE;
  const currentCategories = categories.slice(start, start + PER_PAGE);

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

  if (loading) return <div style={{ padding: "20px" }}>Đang tải...</div>;
  if (error)
    return <div style={{ padding: "20px", color: "red" }}>Lỗi: {error}</div>;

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
          <h2 style={{ margin: 0 }}>🗂️ Quản Lý Danh Mục</h2>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#888" }}>
            Tổng <strong>{categories.length}</strong> danh mục
            {totalPages > 1 && (
              <>
                {" "}
                — trang <strong>{currentPage}</strong> / {totalPages}
              </>
            )}
          </p>
        </div>
        <button onClick={openCreate} style={addBtnStyle}>
          + Thêm danh mục
        </button>
      </div>

      {/* Form thêm/sửa */}
      {showForm && (
        <div style={formBoxStyle}>
          <h4 style={{ margin: "0 0 12px", fontSize: "15px" }}>
            {editItem ? "✏️ Sửa danh mục" : "➕ Thêm danh mục mới"}
          </h4>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <input
              type="text"
              placeholder="Tên danh mục..."
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              style={inputStyle}
              autoFocus
            />
            <button
              onClick={handleSubmit}
              disabled={formLoading}
              style={saveBtnStyle}
            >
              {formLoading ? "Đang lưu..." : editItem ? "Cập nhật" : "Thêm"}
            </button>
            <button onClick={closeForm} style={cancelBtnStyle}>
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr
            style={{
              backgroundColor: "#f8f9fa",
              borderBottom: "2px solid #dee2e6",
            }}
          >
            <th style={thStyle}>ID</th>
            <th style={thStyle}>Tên danh mục</th>
            <th style={thStyle}>Slug</th>
            <th style={{ ...thStyle, textAlign: "right" }}>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {currentCategories.length === 0 ? (
            <tr>
              <td
                colSpan={4}
                style={{ textAlign: "center", padding: "40px", color: "#aaa" }}
              >
                Chưa có danh mục nào
              </td>
            </tr>
          ) : (
            currentCategories.map((cat) => {
              const catName = cat.category_name || "Chưa có tên";
              return (
                <tr
                  key={cat.id}
                  style={{ borderBottom: "1px solid #eee" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#fafafa")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "")
                  }
                >
                  <td
                    style={{
                      ...tdStyle,
                      color: "#888",
                      fontSize: "13px",
                      width: "60px",
                    }}
                  >
                    {cat.id}
                  </td>
                  <td style={{ ...tdStyle, fontWeight: "600" }}>
                    <span style={badgeStyle}>📁</span> {catName}
                  </td>
                  <td style={{ ...tdStyle, color: "#888", fontSize: "13px" }}>
                    {cat.slug || "—"}
                  </td>
                  <td style={{ ...tdStyle, textAlign: "right" }}>
                    <button onClick={() => openEdit(cat)} style={editBtnStyle}>
                      ✏️ Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id, catName)}
                      style={deleteBtnStyle}
                    >
                      🗑️ Xóa
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {/* Phân trang */}
      {totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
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
              <span
                key={idx}
                style={{ padding: "0 4px", color: "#aaa", lineHeight: "38px" }}
              >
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

const addBtnStyle = {
  padding: "10px 20px",
  backgroundColor: "#28a745",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "14px",
};
const saveBtnStyle = {
  padding: "8px 18px",
  backgroundColor: "#1a73e8",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "14px",
  whiteSpace: "nowrap",
};
const cancelBtnStyle = {
  padding: "8px 14px",
  backgroundColor: "#f5f5f5",
  color: "#555",
  border: "1px solid #ddd",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "14px",
};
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
const formBoxStyle = {
  backgroundColor: "#f0f7ff",
  border: "1px solid #c5dff8",
  borderRadius: "10px",
  padding: "16px 20px",
  marginBottom: "20px",
};
const inputStyle = {
  flex: 1,
  padding: "8px 12px",
  fontSize: "14px",
  border: "1px solid #ddd",
  borderRadius: "6px",
  outline: "none",
};
const badgeStyle = { marginRight: "6px" };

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
