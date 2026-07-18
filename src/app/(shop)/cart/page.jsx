"use client";

import Link from "next/link";
import { useCart } from "@/components/context/CartContext";

export default function CartPage() {
  const { items, removeFromCart, updateQty, totalPrice } = useCart();

  const formatCurrency = (value) => value.toLocaleString("vi-VN") + " đ";

  const handleClearAll = () => {
    if (
      !window.confirm("Bạn có chắc muốn xoá tất cả sản phẩm trong giỏ hàng?")
    ) {
      return;
    }
    items.forEach((item) => removeFromCart(item.product_id));
  };

  if (items.length === 0) {
    return (
      <div style={{ padding: "60px 20px", textAlign: "center" }}>
        <h2>🛒 Giỏ Hàng Của Bạn</h2>
        <p style={{ color: "#777", margin: "20px 0" }}>
          Giỏ hàng của bạn đang trống.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            padding: "10px 24px",
            backgroundColor: "#e02337",
            color: "#fff",
            borderRadius: 6,
            textDecoration: "none",
            fontWeight: 600,
          }}
        >
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: "30px 20px", maxWidth: 1000, margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <h2 style={{ margin: 0 }}>🛒 Giỏ Hàng Của Bạn</h2>
        <button
          onClick={handleClearAll}
          style={{
            padding: "8px 16px",
            border: "1px solid #e02337",
            color: "#e02337",
            background: "#fff",
            borderRadius: 6,
            cursor: "pointer",
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          Xoá tất cả
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {items.map((item) => {
          const lineTotal = item.price * item.qty - (item.discount || 0);
          return (
            <div
              key={item.product_id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                border: "1px solid #eee",
                borderRadius: 8,
                padding: 12,
              }}
            >
              <img
                src={item.image}
                alt={item.name}
                style={{
                  width: 80,
                  height: 80,
                  objectFit: "cover",
                  borderRadius: 6,
                }}
              />

              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>{item.name}</div>
                <div
                  style={{ color: "#e02337", fontWeight: 600, marginTop: 4 }}
                >
                  {formatCurrency(item.price)}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  onClick={() => updateQty(item.product_id, item.qty - 1)}
                  style={qtyBtnStyle}
                >
                  −
                </button>
                <span style={{ minWidth: 24, textAlign: "center" }}>
                  {item.qty}
                </span>
                <button
                  onClick={() => updateQty(item.product_id, item.qty + 1)}
                  style={qtyBtnStyle}
                >
                  +
                </button>
              </div>

              <div style={{ width: 120, textAlign: "right", fontWeight: 700 }}>
                {formatCurrency(lineTotal)}
              </div>

              <button
                onClick={() => removeFromCart(item.product_id)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#999",
                  cursor: "pointer",
                  fontSize: 18,
                }}
                title="Xoá sản phẩm"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 30,
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: 20,
        }}
      >
        <div style={{ fontSize: 18 }}>
          Tổng cộng:{" "}
          <span style={{ color: "#e02337", fontWeight: 800, fontSize: 22 }}>
            {formatCurrency(totalPrice)}
          </span>
        </div>
        <Link
          href="/checkout"
          style={{
            padding: "12px 32px",
            backgroundColor: "#e02337",
            color: "#fff",
            borderRadius: 6,
            textDecoration: "none",
            fontWeight: 700,
            textTransform: "uppercase",
          }}
        >
          Thanh toán
        </Link>
      </div>
    </div>
  );
}

const qtyBtnStyle = {
  width: 28,
  height: 28,
  border: "1px solid #ddd",
  borderRadius: 4,
  background: "#fff",
  cursor: "pointer",
  fontWeight: 700,
};
