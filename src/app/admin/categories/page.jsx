"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import categoryServices from "@/services/categoryServices";
import { useAuth } from "@/components/context/AuthContext";

const PER_PAGE = 8;

// Backend Laravel yêu cầu "status" là số 0 hoặc 1 (rule: required|in:0,1)
// 1 = Hoạt động, 0 = Ngừng hoạt động.
const STATUS_FIELD = "status";
const STATUS_ACTIVE = 1;
const STATUS_INACTIVE = 0;

export default function AdminCategoriesPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading, logout } = useAuth();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Form thêm/sửa
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null); // null = thêm mới
  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formStatus, setFormStatus] = useState(STATUS_ACTIVE);
  const [formParentId, setFormParentId] = useState(0); // 0 = không có danh mục cha
  const [formLoading, setFormLoading] = useState(false);

  // Danh sách danh mục cha để chọn trong dropdown (parent_id = 0)
  const [parentCategories, setParentCategories] = useState([]);

  const slugify = (str) =>
    str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");

  // Trạng thái đang được cập nhật nhanh (toggle) để disable nút trong lúc chờ
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    fetchCategories();
    fetchParentCategories();
  }, []);

  useEffect(() => {
    // Đợi AuthContext load xong (đọc localStorage) rồi mới quyết định điều hướng,
    // tránh redirect nhầm ngay khi vừa reload trang trong lúc chưa kịp đọc token.
    if (!authLoading && !isAuthenticated) {
      router.push("/admin/login");
    }
  }, [authLoading, isAuthenticated, router]);

  const handleLogout = () => {
    logout();
    router.push("/admin/login");
  };

  // Khi API báo 401 (hết hạn token) / 403 (không đủ quyền) thì đăng xuất
  // để người dùng đăng nhập lại
  const handleAuthError = (err) => {
    if (err.status === 401 || err.status === 403) {
      handleLogout();
      alert(
        "Phiên đăng nhập đã hết hạn hoặc không đủ quyền. Vui lòng đăng nhập lại.",
      );
      return true;
    }
    return false;
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`);
      const json = await res.json();
      const list = Array.isArray(json)
        ? json
        : json.categories || json.data || [];
      setCategories(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchParentCategories = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/parentCategories`,
      );
      const json = await res.json();
      const list = Array.isArray(json) ? json : json.data || [];
      setParentCategories(list);
    } catch {
      // Không chặn cả trang nếu lỗi -> chỉ đơn giản là dropdown sẽ trống
      setParentCategories([]);
    }
  };

  const openCreate = () => {
    setEditItem(null);
    setFormName("");
    setFormSlug("");
    setFormStatus(STATUS_ACTIVE);
    setFormParentId(0);
    setShowForm(true);
  };

  const openEdit = (cat) => {
    setEditItem(cat);
    setFormName(cat.category_name || "");
    setFormSlug(cat.slug || "");
    setFormStatus(
      Number(cat[STATUS_FIELD]) === 0 ? STATUS_INACTIVE : STATUS_ACTIVE,
    );
    setFormParentId(Number(cat.parent_id) || 0);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditItem(null);
    setFormName("");
    setFormSlug("");
    setFormStatus(STATUS_ACTIVE);
    setFormParentId(0);
  };

  const handleNameChange = (value) => {
    setFormName(value);
    // Chỉ tự sinh slug khi đang thêm mới và người dùng chưa tự gõ slug riêng
    if (!editItem) setFormSlug(slugify(value));
  };

  const handleSubmit = async () => {
    if (!formName.trim()) return alert("Vui lòng nhập tên danh mục!");
    try {
      setFormLoading(true);
      const payload = {
        category_name: formName,
        slug: formSlug.trim() || slugify(formName),
        [STATUS_FIELD]: Number(formStatus),
        // 0 = danh mục gốc, không có cha
        parent_id: Number(formParentId) || 0,
      };
      if (editItem) {
        await categoryServices.update(editItem.id, payload);
        alert("Đã cập nhật!");
      } else {
        await categoryServices.create(payload);
        alert("Đã thêm!");
      }
      closeForm();
      fetchCategories();
    } catch (err) {
      if (!handleAuthError(err)) alert("Lỗi: " + err.message);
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
      if (!handleAuthError(err)) alert("Lỗi: " + err.message);
    }
  };

  const toggleStatus = async (cat) => {
    const isCurrentlyActive = Number(cat[STATUS_FIELD]) !== 0;
    const nextStatus = isCurrentlyActive ? STATUS_INACTIVE : STATUS_ACTIVE;
    try {
      setTogglingId(cat.id);
      await categoryServices.update(cat.id, { [STATUS_FIELD]: nextStatus });
      setCategories((prev) =>
        prev.map((c) =>
          c.id === cat.id ? { ...c, [STATUS_FIELD]: nextStatus } : c,
        ),
      );
    } catch (err) {
      if (!handleAuthError(err))
        alert("Lỗi khi đổi trạng thái: " + err.message);
    } finally {
      setTogglingId(null);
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

  // Đang đợi AuthContext xác định trạng thái đăng nhập, hoặc đang điều hướng
  // sang trang login -> không render nội dung trang quản lý
  if (authLoading || !isAuthenticated) return null;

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

      {/* Modal thêm/sửa */}
      {showForm && (
        <div style={overlayStyle} onClick={closeForm}>
          <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <h3 style={modalTitleStyle}>
              {editItem ? "Sửa danh mục" : "Thêm danh mục"}
            </h3>

            <div style={fieldStyle}>
              <label style={labelStyle}>Tên danh mục</label>
              <input
                type="text"
                placeholder="Ví dụ: Giày thể thao nam"
                value={formName}
                onChange={(e) => handleNameChange(e.target.value)}
                style={modalInputStyle}
                autoFocus
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Slug</label>
              <input
                type="text"
                placeholder="giay-the-thao-nam"
                value={formSlug}
                onChange={(e) => setFormSlug(e.target.value)}
                style={modalInputStyle}
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Danh mục cha</label>
              <select
                value={formParentId}
                onChange={(e) => setFormParentId(Number(e.target.value))}
                style={modalInputStyle}
              >
                <option value={0}>-- Không có (danh mục gốc) --</option>
                {parentCategories
                  .filter((p) => !editItem || p.id !== editItem.id)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.category_name}
                    </option>
                  ))}
              </select>
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Trạng thái</label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(Number(e.target.value))}
                style={modalInputStyle}
              >
                <option value={STATUS_ACTIVE}>Hoạt động</option>
                <option value={STATUS_INACTIVE}>Ngừng hoạt động</option>
              </select>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                marginTop: "20px",
              }}
            >
              <button onClick={closeForm} style={modalCancelBtnStyle}>
                Hủy
              </button>
              <button
                onClick={handleSubmit}
                disabled={formLoading}
                style={modalSaveBtnStyle}
              >
                {formLoading ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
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
            <th style={thStyle}>Trạng thái</th>
            <th style={{ ...thStyle, textAlign: "right" }}>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {currentCategories.length === 0 ? (
            <tr>
              <td
                colSpan={5}
                style={{ textAlign: "center", padding: "40px", color: "#aaa" }}
              >
                Chưa có danh mục nào
              </td>
            </tr>
          ) : (
            currentCategories.map((cat) => {
              const catName = cat.category_name || "Chưa có tên";
              const isActive = Number(cat[STATUS_FIELD]) !== 0;
              const isToggling = togglingId === cat.id;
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
                  <td style={tdStyle}>
                    <button
                      onClick={() => toggleStatus(cat)}
                      disabled={isToggling}
                      style={statusBtnStyle(isActive, isToggling)}
                      title="Bấm để đổi trạng thái"
                    >
                      ●{" "}
                      {isToggling
                        ? "Đang lưu..."
                        : isActive
                          ? "Hoạt động"
                          : "Ngừng hoạt động"}
                    </button>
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
const logoutBtnStyle = {
  padding: "8px 14px",
  backgroundColor: "#f5f5f5",
  color: "#555",
  border: "1px solid #ddd",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "13px",
};
const overlayStyle = {
  position: "fixed",
  inset: 0,
  backgroundColor: "rgba(20, 24, 32, 0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 100,
};
const modalStyle = {
  backgroundColor: "#fff",
  borderRadius: "14px",
  padding: "28px 30px 24px",
  width: "440px",
  maxWidth: "90vw",
  boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
};
const modalTitleStyle = {
  margin: "0 0 20px",
  fontSize: "22px",
  fontWeight: "700",
};
const fieldStyle = { marginBottom: "16px" };
const labelStyle = {
  display: "block",
  fontSize: "14px",
  fontWeight: "600",
  color: "#555",
  marginBottom: "6px",
};
const modalInputStyle = {
  width: "100%",
  padding: "11px 14px",
  fontSize: "14px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  outline: "none",
  boxSizing: "border-box",
  backgroundColor: "#fff",
  color: "#333",
};
const modalSaveBtnStyle = {
  padding: "10px 22px",
  backgroundColor: "#1a73e8",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: "600",
  whiteSpace: "nowrap",
};
const modalCancelBtnStyle = {
  padding: "10px 18px",
  backgroundColor: "#f0f1f3",
  color: "#333",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: "500",
};

const saveBtnStyle = {
  padding: "8px 18px",
  backgroundColor: "#1a73e8",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "14px",
  fontWeight: "600",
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
const formTitleStyle = {
  margin: "0 0 14px",
  fontSize: "15px",
  fontWeight: "700",
  display: "flex",
  alignItems: "center",
};
const inputStyle = {
  flex: 1,
  padding: "8px 12px",
  fontSize: "14px",
  border: "1px solid #ddd",
  borderRadius: "6px",
  outline: "none",
};
const selectStyle = {
  padding: "8px 12px",
  fontSize: "14px",
  border: "1px solid #ddd",
  borderRadius: "6px",
  outline: "none",
  backgroundColor: "#fff",
};
const badgeStyle = { marginRight: "6px" };

const statusBtnStyle = (isActive, isToggling) => ({
  padding: "5px 12px",
  fontSize: "12.5px",
  fontWeight: "600",
  border: "none",
  borderRadius: "20px",
  cursor: isToggling ? "not-allowed" : "pointer",
  opacity: isToggling ? 0.6 : 1,
  backgroundColor: isActive ? "#e3f7ea" : "#fdeaea",
  color: isActive ? "#1c8c4f" : "#c23a3a",
});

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
