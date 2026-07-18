"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/context/AuthContext";
import { useCart } from "@/components/context/CartContext";
import { useToast } from "@/components/context/ToastContext";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successOrder, setSuccessOrder] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login?returnUrl=/checkout");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return null;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Vui lòng nhập họ tên";
    if (!form.email.trim()) newErrors.email = "Vui lòng nhập email";
    if (!form.phone.trim()) newErrors.phone = "Vui lòng nhập số điện thoại";
    if (!form.address.trim()) newErrors.address = "Vui lòng nhập địa chỉ";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const formatCurrency = (value) =>
    Number(value).toLocaleString("vi-VN") + " đ";

  const handleConfirmOrder = async () => {
    if (items.length === 0) return;
    if (!validate()) return;

    setLoading(true);
    setErrors((prev) => ({ ...prev, general: "" }));
    const token = localStorage.getItem("token");
    try {
      const payload = {
        user_id: user.id,
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        items: items.map((i) => ({
          product_id: i.product_id,
          qty: i.qty,
          price: i.price,
          discount: i.discount || 0,
        })),
      };

      const res = await fetch(`${API_BASE_URL}/saveOrder`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Đặt hàng thất bại.");
      }

      setSuccessOrder({
        orderId: data.order_id,
        total: data.total ?? totalPrice,
      });
      clearCart();
      showToast("Đặt hàng thành công!");
    } catch (err) {
      setErrors((prev) => ({ ...prev, general: err.message }));
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  // ------- MÀN HÌNH THÀNH CÔNG -------
  if (successOrder) {
    return (
      <div
        style={{
          maxWidth: 600,
          margin: "60px auto",
          padding: "0 20px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 70,
            height: 70,
            borderRadius: "50%",
            backgroundColor: "#e8f5e9",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
          }}
        >
          <i
            className="fa fa-check"
            style={{ fontSize: 32, color: "#4CAF50" }}
          ></i>
        </div>

        <h2 style={{ marginBottom: 10 }}>Thanh toán thành công!</h2>
        <p style={{ color: "#777", marginBottom: 6 }}>
          Mã đơn hàng: <strong>#{successOrder.orderId}</strong>
        </p>
        <p style={{ color: "#777", marginBottom: 30 }}>
          Tổng thanh toán:{" "}
          <strong style={{ color: "#D10024" }}>
            {formatCurrency(successOrder.total)}
          </strong>
        </p>

        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <Link
            href="/"
            style={{
              padding: "12px 28px",
              backgroundColor: "#1E1F29",
              color: "#fff",
              borderRadius: 6,
              textDecoration: "none",
              fontWeight: 700,
            }}
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  // ------- GIỎ HÀNG TRỐNG -------
  if (items.length === 0) {
    return (
      <div style={{ padding: 60, textAlign: "center" }}>
        <p style={{ marginBottom: 20 }}>
          Giỏ hàng trống, không thể thanh toán.
        </p>
        <Link
          href="/"
          style={{ color: "#D10024", fontWeight: 700, textDecoration: "none" }}
        >
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  // ------- FORM CHECKOUT -------
  return (
    <div style={{ maxWidth: 1000, margin: "40px auto", padding: "0 20px" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.2fr 1fr",
          gap: 24,
          alignItems: "start",
        }}
      >
        {/* THÔNG TIN GIAO HÀNG */}
        <div
          style={{
            backgroundColor: "#fff",
            border: "1px solid #eee",
            borderRadius: 10,
            padding: 28,
          }}
        >
          <h3 style={{ marginBottom: 20, fontWeight: 700 }}>
            Thông tin giao hàng
          </h3>

          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Họ tên</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              style={inputStyle}
              placeholder="Nguyễn Văn A"
            />
            {errors.name && <small style={errorTextStyle}>{errors.name}</small>}
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              style={inputStyle}
              placeholder="email@example.com"
            />
            {errors.email && (
              <small style={errorTextStyle}>{errors.email}</small>
            )}
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Số điện thoại</label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              style={inputStyle}
              placeholder="09xxxxxxxx"
            />
            {errors.phone && (
              <small style={errorTextStyle}>{errors.phone}</small>
            )}
          </div>

          <div style={{ marginBottom: 4 }}>
            <label style={labelStyle}>Địa chỉ</label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              rows={3}
              style={{ ...inputStyle, resize: "vertical" }}
              placeholder="Số nhà, đường, quận/huyện, tỉnh/thành"
            />
            {errors.address && (
              <small style={errorTextStyle}>{errors.address}</small>
            )}
          </div>
        </div>

        {/* ĐƠN HÀNG */}
        <div
          style={{
            backgroundColor: "#fff",
            border: "1px solid #eee",
            borderRadius: 10,
            padding: 28,
          }}
        >
          <h3 style={{ marginBottom: 20, fontWeight: 700 }}>Đơn hàng</h3>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14,
              marginBottom: 20,
            }}
          >
            {items.map((item) => (
              <div
                key={item.product_id}
                style={{ display: "flex", alignItems: "center", gap: 12 }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  style={{
                    width: 48,
                    height: 48,
                    objectFit: "cover",
                    borderRadius: 6,
                    border: "1px solid #eee",
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: 12, color: "#999" }}>x{item.qty}</div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>
                  {formatCurrency(item.price * item.qty - (item.discount || 0))}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: "1px solid #eee",
              paddingTop: 16,
              marginBottom: 20,
              alignItems: "center",
            }}
          >
            <span style={{ fontWeight: 600 }}>Tổng tiền</span>
            <span style={{ fontWeight: 800, fontSize: 18, color: "#D10024" }}>
              {formatCurrency(totalPrice)}
            </span>
          </div>

          {errors.general && (
            <div style={{ color: "#D10024", fontSize: 13, marginBottom: 12 }}>
              {errors.general}
            </div>
          )}

          <button
            onClick={handleConfirmOrder}
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              backgroundColor: "#D10024",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              fontWeight: 700,
              fontSize: 14,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              transition: "background-color 0.2s ease",
            }}
            onMouseEnter={(e) => {
              if (!loading) e.target.style.backgroundColor = "#1E1F29";
            }}
            onMouseLeave={(e) => {
              if (!loading) e.target.style.backgroundColor = "#D10024";
            }}
          >
            {loading ? "Đang xử lý..." : "Xác nhận đặt hàng"}
          </button>

          <div style={{ textAlign: "center", marginTop: 14 }}>
            <Link
              href="/cart"
              style={{ fontSize: 13, color: "#777", textDecoration: "none" }}
            >
              ← Quay lại giỏ hàng
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const labelStyle = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  marginBottom: 6,
  color: "#333",
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid #ddd",
  borderRadius: 6,
  fontSize: 14,
  outline: "none",
  boxSizing: "border-box",
};

const errorTextStyle = {
  color: "#D10024",
  fontSize: 12,
  marginTop: 4,
  display: "block",
};
