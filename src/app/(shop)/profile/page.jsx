"use client";

import { useState, useEffect, Fragment } from "react";
import { useRouter } from "next/navigation";
import authServices from "@/services/authServices";
import { useAuth } from "@/components/context/AuthContext";

// Nhãn hiển thị cho trạng thái đơn hàng — khớp chính xác với
// Order::statuses() trong app/Models/Order.php (chỉ 4 trạng thái).
const ORDER_STATUS_LABELS = {
  pending: { label: "Chờ xác nhận", color: "#F5A623" },
  processing: { label: "Đang xử lý", color: "#4A90D9" },
  completed: { label: "Hoàn thành", color: "#2ECC71" },
  cancelled: { label: "Đã huỷ", color: "#D10024" },
};

function getStatusInfo(status) {
  return (
    ORDER_STATUS_LABELS[status] || {
      label: String(status ?? "—"),
      color: "#888",
    }
  );
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("vi-VN");
  } catch {
    return dateStr;
  }
}

function formatPrice(value) {
  return `${Number(value || 0).toLocaleString("vi-VN")} đ`;
}

export default function ProfilePage() {
  const router = useRouter();
  const {
    user,
    isAuthenticated,
    loading: authLoading,
    loginSuccess,
  } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    address: "",
    birthday: "",
    gender: 1,
    image: null,
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // ─── State cho phần Đơn hàng của tôi ───
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [orderDetailsMap, setOrderDetailsMap] = useState({}); // { [orderId]: items[] }
  const [detailsLoadingId, setDetailsLoadingId] = useState(null);

  // Chưa đăng nhập thì đá về trang login
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  // Đổ dữ liệu user hiện tại vào form
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        username: user.username || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        birthday: user.birthday ? user.birthday.slice(0, 10) : "",
        gender: user.gender ?? 1,
        image: null,
      });
      if (user.image) {
        setImagePreview(`${process.env.NEXT_PUBLIC_IMAGES_URL}${user.image}`);
      }
    }
  }, [user]);

  // Lấy danh sách đơn hàng của user hiện tại
  useEffect(() => {
    if (!user?.id) return;

    const fetchOrders = async () => {
      setOrdersLoading(true);
      setOrdersError("");
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/ordersByUser/${user.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          },
        );
        if (!res.ok) throw new Error("Không tải được danh sách đơn hàng");
        const data = await res.json();
        setOrders(data.data || data);
      } catch (err) {
        console.error(err);
        setOrdersError("Không tải được danh sách đơn hàng. Vui lòng thử lại.");
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchOrders();
  }, [user?.id]);

  const toggleOrderDetails = async (orderId) => {
    // Đang mở -> đóng lại
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }

    setExpandedOrderId(orderId);

    // Đã có dữ liệu rồi thì không fetch lại
    if (orderDetailsMap[orderId]) return;

    setDetailsLoadingId(orderId);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/getByOrderId/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        },
      );
      if (!res.ok) throw new Error("Không tải được chi tiết đơn hàng");
      const data = await res.json();
      const items = data.data || data;
      setOrderDetailsMap((prev) => ({ ...prev, [orderId]: items }));
    } catch (err) {
      console.error(err);
      setOrderDetailsMap((prev) => ({ ...prev, [orderId]: [] }));
    } finally {
      setDetailsLoadingId(null);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleGenderChange = (e) => {
    setFormData((prev) => ({ ...prev, gender: Number(e.target.value) }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, image: file }));
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Vui lòng nhập họ và tên";
    if (!formData.username.trim())
      newErrors.username = "Vui lòng nhập username";
    if (!formData.email.trim()) {
      newErrors.email = "Vui lòng nhập email";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email không hợp lệ";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await authServices.updateMe(formData);
      const updatedUser = result?.data || result;

      // Cập nhật lại user trong AuthContext + localStorage
      const token = localStorage.getItem("token");
      loginSuccess(token, updatedUser);

      setSuccessMessage("Cập nhật thông tin thành công!");
    } catch (error) {
      const backendErrors = error?.response?.data?.errors;
      if (backendErrors) {
        const mapped = {};
        Object.keys(backendErrors).forEach((field) => {
          mapped[field] = Array.isArray(backendErrors[field])
            ? backendErrors[field][0]
            : backendErrors[field];
        });
        setErrors((prev) => ({ ...prev, ...mapped }));
      } else {
        const serverMessage =
          error?.response?.data?.message ||
          error?.message ||
          "Cập nhật thất bại. Vui lòng thử lại.";
        setErrors((prev) => ({ ...prev, general: serverMessage }));
      }
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return null;

  return (
    <div
      className="rf-wrapper"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px",
        width: "100%",
      }}
    >
      <div className="rf-card">
        <h2 className="rf-title">Thông tin tài khoản</h2>

        <form onSubmit={handleSubmit} noValidate>
          <div className="rf-grid">
            {successMessage && (
              <div className="rf-alert success">{successMessage}</div>
            )}
            {errors.general && (
              <div className="rf-alert danger">{errors.general}</div>
            )}

            <div className="rf-field">
              <label htmlFor="name">Họ và tên</label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className={errors.name ? "error" : ""}
              />
              {errors.name && <small>{errors.name}</small>}
            </div>

            <div className="rf-field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                name="username"
                type="text"
                value={formData.username}
                onChange={handleChange}
                className={errors.username ? "error" : ""}
              />
              {errors.username && <small>{errors.username}</small>}
            </div>

            <div className="rf-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? "error" : ""}
              />
              {errors.email && <small>{errors.email}</small>}
            </div>

            <div className="rf-field">
              <label htmlFor="phone">Số điện thoại</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className={errors.phone ? "error" : ""}
              />
              {errors.phone && <small>{errors.phone}</small>}
            </div>

            <div className="rf-field">
              <label htmlFor="birthday">Ngày sinh</label>
              <input
                id="birthday"
                name="birthday"
                type="date"
                value={formData.birthday}
                onChange={handleChange}
                className={errors.birthday ? "error" : ""}
              />
              {errors.birthday && <small>{errors.birthday}</small>}
            </div>

            <div className="rf-field">
              <label htmlFor="address">Địa chỉ</label>
              <input
                id="address"
                name="address"
                type="text"
                value={formData.address}
                onChange={handleChange}
                className={errors.address ? "error" : ""}
              />
              {errors.address && <small>{errors.address}</small>}
            </div>

            <div className="rf-field">
              <label>Giới tính</label>
              <div className="rf-gender">
                <label>
                  <input
                    type="radio"
                    name="gender"
                    value={1}
                    checked={formData.gender === 1}
                    onChange={handleGenderChange}
                  />
                  Nam
                </label>
                <label>
                  <input
                    type="radio"
                    name="gender"
                    value={0}
                    checked={formData.gender === 0}
                    onChange={handleGenderChange}
                  />
                  Nữ
                </label>
              </div>
            </div>

            <div className="rf-field">
              <label>Ảnh đại diện</label>
              <label className="rf-file-label">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                <span className="rf-file-btn">Chọn ảnh</span>
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="preview"
                    className="rf-img-preview"
                  />
                ) : (
                  <span className="rf-file-name">Chưa chọn file</span>
                )}
              </label>
            </div>

            <div className="rf-submit">
              <button type="submit" className="rf-btn" disabled={loading}>
                {loading ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* ─────────── ĐƠN HÀNG CỦA TÔI ─────────── */}
      <div className="rf-card" style={{ width: "100%" }}>
        <h2 className="rf-title">Đơn hàng của tôi</h2>

        {ordersLoading ? (
          <p style={{ padding: "16px 0" }}>Đang tải đơn hàng...</p>
        ) : ordersError ? (
          <div className="rf-alert danger">{ordersError}</div>
        ) : orders.length === 0 ? (
          <p style={{ padding: "16px 0", color: "#888" }}>
            Bạn chưa có đơn hàng nào.
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr
                  style={{ borderBottom: "2px solid #eee", textAlign: "left" }}
                >
                  <th style={{ padding: "10px 8px" }}>Mã đơn</th>
                  <th style={{ padding: "10px 8px" }}>Ngày đặt</th>
                  <th style={{ padding: "10px 8px" }}>Tổng tiền</th>
                  <th style={{ padding: "10px 8px" }}>Trạng thái</th>
                  <th style={{ padding: "10px 8px" }}></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const statusInfo = getStatusInfo(order.status);
                  const isExpanded = expandedOrderId === order.id;
                  const items = orderDetailsMap[order.id];
                  const isLoadingDetails = detailsLoadingId === order.id;

                  return (
                    <Fragment key={order.id}>
                      <tr style={{ borderBottom: "1px solid #f0f0f0" }}>
                        <td style={{ padding: "10px 8px", fontWeight: 600 }}>
                          #{order.id}
                        </td>
                        <td style={{ padding: "10px 8px" }}>
                          {formatDate(order.created_at)}
                        </td>
                        <td
                          style={{
                            padding: "10px 8px",
                            color: "#D10024",
                            fontWeight: 700,
                          }}
                        >
                          {formatPrice(order.total)}
                        </td>
                        <td style={{ padding: "10px 8px" }}>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "3px 10px",
                              borderRadius: "12px",
                              fontSize: "12px",
                              fontWeight: 600,
                              color: "#fff",
                              backgroundColor: statusInfo.color,
                            }}
                          >
                            {statusInfo.label}
                          </span>
                        </td>
                        <td style={{ padding: "10px 8px" }}>
                          <button
                            type="button"
                            className="rf-btn"
                            style={{ padding: "6px 14px", fontSize: "13px" }}
                            onClick={() => toggleOrderDetails(order.id)}
                          >
                            {isExpanded ? "Ẩn chi tiết" : "Xem chi tiết"}
                          </button>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr>
                          <td colSpan={5} style={{ padding: "0 8px 16px" }}>
                            <div
                              style={{
                                backgroundColor: "#fafafa",
                                borderRadius: "8px",
                                padding: "14px 16px",
                              }}
                            >
                              {isLoadingDetails ? (
                                <p>Đang tải chi tiết...</p>
                              ) : !items || items.length === 0 ? (
                                <p style={{ color: "#888" }}>
                                  Không có sản phẩm trong đơn này.
                                </p>
                              ) : (
                                items.map((item, idx) => (
                                  <div
                                    key={item.id || idx}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "12px",
                                      padding: "8px 0",
                                      borderBottom:
                                        idx < items.length - 1
                                          ? "1px solid #eee"
                                          : "none",
                                    }}
                                  >
                                    {item.image && (
                                      <img
                                        src={`${process.env.NEXT_PUBLIC_IMAGES_URL}${item.image}`}
                                        alt={item.product_name}
                                        style={{
                                          width: "48px",
                                          height: "48px",
                                          objectFit: "cover",
                                          borderRadius: "6px",
                                        }}
                                      />
                                    )}
                                    <div style={{ flex: 1 }}>
                                      <div style={{ fontWeight: 600 }}>
                                        {item.product_name || "Sản phẩm"}
                                      </div>
                                      <div
                                        style={{
                                          fontSize: "13px",
                                          color: "#888",
                                        }}
                                      >
                                        SL: {item.quantity} ×{" "}
                                        {formatPrice(item.price)}
                                      </div>
                                    </div>
                                    <div
                                      style={{
                                        fontWeight: 700,
                                        color: "#D10024",
                                      }}
                                    >
                                      {formatPrice(
                                        (item.price || 0) *
                                          (item.quantity || 1),
                                      )}
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
