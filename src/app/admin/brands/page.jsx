"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/context/AuthContext";

const PER_PAGE = 8;

// Giả định giống category: Laravel yêu cầu "status" là số 0 hoặc 1
// (rule: required|in:0,1). 1 = Hoạt động, 0 = Ngừng hoạt động.
const STATUS_FIELD = "status";
const STATUS_ACTIVE = 1;
const STATUS_INACTIVE = 0;

export default function AdminBrandsPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading, logout } = useAuth();

  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Form thêm/sửa
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null); // null = thêm mới
  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formSortOrder, setFormSortOrder] = useState(0);
  const [formStatus, setFormStatus] = useState(STATUS_ACTIVE);
  const [formLoading, setFormLoading] = useState(false);

  const [togglingId, setTogglingId] = useState(null);

  const getToken = () => localStorage.getItem("token");

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Accept: "application/json",
    Authorization: `Bearer ${getToken()}`,
  });

  const slugify = (str) =>
    str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");

  useEffect(() => {
    fetchBrands();
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/admin/login");
    }
  }, [authLoading, isAuthenticated, router]);

  const handleLogout = () => {
    logout();
    router.push("/admin/login");
  };

  const handleAuthError = (status) => {
    if (status === 401 || status === 403) {
      handleLogout();
      alert(
        "Phiên đăng nhập đã hết hạn hoặc không đủ quyền. Vui lòng đăng nhập lại.",
      );
      return true;
    }
    return false;
  };

  const fetchBrands = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        "pagination[page]": 1,
        "pagination[pageSize]": 1000, // lấy hết để phân trang phía client, giống trang category
      });
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/brandsByPageSize?${params.toString()}`,
        { headers: authHeaders() },
      );
      if (!res.ok) {
        if (handleAuthError(res.status)) return;
        throw new Error("Không tải được danh sách thương hiệu.");
      }
      const json = await res.json();
      const list = Array.isArray(json) ? json : json.data || json.brands || [];
      setBrands(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditItem(null);
    setFormName("");
    setFormSlug("");
    setFormDescription("");
    setFormSortOrder(0);
    setFormStatus(STATUS_ACTIVE);
    setShowForm(true);
  };

  const openEdit = (brand) => {
    setEditItem(brand);
    setFormName(brand.name || "");
    setFormSlug(brand.slug || "");
    setFormDescription(brand.description || "");
    setFormSortOrder(
      brand.sort_order !== undefined && brand.sort_order !== null
        ? Number(brand.sort_order)
        : 0,
    );
    setFormStatus(
      Number(brand[STATUS_FIELD]) === 0 ? STATUS_INACTIVE : STATUS_ACTIVE,
    );
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditItem(null);
    setFormName("");
    setFormSlug("");
    setFormDescription("");
    setFormSortOrder(0);
    setFormStatus(STATUS_ACTIVE);
  };

  const handleNameChange = (value) => {
    setFormName(value);
    if (!editItem) setFormSlug(slugify(value));
  };

  const handleSubmit = async () => {
    if (!formName.trim()) return alert("Vui lòng nhập tên thương hiệu!");
    try {
      setFormLoading(true);
      const payload = {
        name: formName,
        slug: formSlug.trim() || slugify(formName),
        description: formDescription || "",
        sort_order: Number.isFinite(Number(formSortOrder))
          ? Number(formSortOrder)
          : 0,
        [STATUS_FIELD]: Number(formStatus),
      };

      const url = editItem
        ? `${process.env.NEXT_PUBLIC_API_URL}/brands/${editItem.id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/brands`;
      const method = editItem ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        if (handleAuthError(res.status)) return;
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Lưu thương hiệu thất bại.");
      }

      alert(editItem ? "Đã cập nhật!" : "Đã thêm!");
      closeForm();
      fetchBrands();
    } catch (err) {
      alert("Lỗi: " + err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Xóa thương hiệu "${name}"?`)) return;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/softDeleteBrand/${id}`,
        { method: "DELETE", headers: authHeaders() },
      );
      if (!res.ok) {
        if (handleAuthError(res.status)) return;
        throw new Error("Xóa thất bại.");
      }
      alert("Đã xóa!");
      fetchBrands();
    } catch (err) {
      alert("Lỗi: " + err.message);
    }
  };

  const toggleStatus = async (brand) => {
    const isCurrentlyActive = Number(brand[STATUS_FIELD]) !== 0;
    const nextStatus = isCurrentlyActive ? STATUS_INACTIVE : STATUS_ACTIVE;
    try {
      setTogglingId(brand.id);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/brands/${brand.id}`,
        {
          method: "PUT",
          headers: authHeaders(),
          body: JSON.stringify({ [STATUS_FIELD]: nextStatus }),
        },
      );
      if (!res.ok) {
        if (handleAuthError(res.status)) return;
        throw new Error("Đổi trạng thái thất bại.");
      }
      setBrands((prev) =>
        prev.map((b) =>
          b.id === brand.id ? { ...b, [STATUS_FIELD]: nextStatus } : b,
        ),
      );
    } catch (err) {
      alert("Lỗi khi đổi trạng thái: " + err.message);
    } finally {
      setTogglingId(null);
    }
  };

  // Phân trang
  const totalPages = Math.ceil(brands.length / PER_PAGE);
  const start = (currentPage - 1) * PER_PAGE;
  const currentBrands = brands.slice(start, start + PER_PAGE);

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
          <h2 style={{ margin: 0 }}>🏷️ Quản Lý Thương Hiệu</h2>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#888" }}>
            Tổng <strong>{brands.length}</strong> thương hiệu
            {totalPages > 1 && (
              <>
                {" "}
                — trang <strong>{currentPage}</strong> / {totalPages}
              </>
            )}
          </p>
        </div>
        <button onClick={openCreate} style={addBtnStyle}>
          + Thêm thương hiệu
        </button>
      </div>

      {/* Modal thêm/sửa */}
      {showForm && (
        <div style={overlayStyle} onClick={closeForm}>
          <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <h3 style={modalTitleStyle}>
              {editItem ? "Sửa thương hiệu" : "Thêm thương hiệu"}
            </h3>

            <div style={fieldStyle}>
              <label style={labelStyle}>Tên thương hiệu</label>
              <input
                type="text"
                placeholder="Ví dụ: Samsung"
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
                placeholder="samsung"
                value={formSlug}
                onChange={(e) => setFormSlug(e.target.value)}
                style={modalInputStyle}
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Mô tả</label>
              <textarea
                placeholder="Mô tả ngắn về thương hiệu (không bắt buộc)"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                style={{
                  ...modalInputStyle,
                  minHeight: "80px",
                  resize: "vertical",
                }}
              />
            </div>

            <div style={fieldStyle}>
              <label style={labelStyle}>Thứ tự hiển thị</label>
              <input
                type="number"
                placeholder="0"
                value={formSortOrder}
                onChange={(e) => setFormSortOrder(e.target.value)}
                style={modalInputStyle}
              />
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
            <th style={thStyle}>Tên thương hiệu</th>
            <th style={thStyle}>Slug</th>
            <th style={thStyle}>Trạng thái</th>
            <th style={{ ...thStyle, textAlign: "right" }}>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {currentBrands.length === 0 ? (
            <tr>
              <td
                colSpan={5}
                style={{ textAlign: "center", padding: "40px", color: "#aaa" }}
              >
                Chưa có thương hiệu nào
              </td>
            </tr>
          ) : (
            currentBrands.map((brand) => {
              const brandName = brand.name || "Chưa có tên";
              const isActive = Number(brand[STATUS_FIELD]) !== 0;
              const isToggling = togglingId === brand.id;
              return (
                <tr
                  key={brand.id}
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
                    {brand.id}
                  </td>
                  <td style={{ ...tdStyle, fontWeight: "600" }}>
                    <span style={badgeStyle}>🏷️</span> {brandName}
                  </td>
                  <td style={{ ...tdStyle, color: "#888", fontSize: "13px" }}>
                    {brand.slug || "—"}
                  </td>
                  <td style={tdStyle}>
                    <button
                      onClick={() => toggleStatus(brand)}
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
                    <button
                      onClick={() => openEdit(brand)}
                      style={editBtnStyle}
                    >
                      ✏️ Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(brand.id, brandName)}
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

// --- Styles (giống hệt trang category) ---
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
