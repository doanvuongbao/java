"use client";

import React, { useState } from "react";

export default function ProductDetail({ product }) {
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <div className="text-center text-muted my-5 p-4">
        <p className="fw-semibold">Đang tải sản phẩm...</p>
      </div>
    );
  }

  const handleAddCart = () => {
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
    alert(`Đã thêm ${quantity} sản phẩm: ${product.name}`);
  };

  return (
    <div className="container my-5" style={{ fontFamily: "sans-serif" }}>
      {/* Breadcrumb */}
      <nav style={{ fontSize: "13px", color: "#888", marginBottom: "20px" }}>
        <a href="/" style={{ color: "#888", textDecoration: "none" }}>
          Trang chủ
        </a>
        <span style={{ margin: "0 8px" }}>›</span>
        <a href="/products" style={{ color: "#888", textDecoration: "none" }}>
          Sản phẩm
        </a>
        <span style={{ margin: "0 8px" }}>›</span>
        <span style={{ color: "#1E1F29", fontWeight: "600" }}>
          {product.name}
        </span>
      </nav>

      {/* Main card */}
      <div
        style={{
          background: "#fff",
          borderRadius: "12px",
          boxShadow: "0 2px 16px rgba(0,0,0,0.08)",
          padding: "32px",
        }}
      >
        <div className="row g-5 align-items-start">
          {/* ẢNH */}
          <div className="col-12 col-md-6">
            <div
              style={{
                background: "#f8f8f8",
                borderRadius: "12px",
                border: "1px solid #eee",
                height: "420px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                padding: "20px",
              }}
            >
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  style={{
                    maxHeight: "100%",
                    maxWidth: "100%",
                    objectFit: "contain",
                  }}
                  onError={(e) => (e.target.src = "/img/placeholder.png")}
                />
              ) : (
                <span style={{ color: "#aaa", fontWeight: "600" }}>
                  Không có ảnh
                </span>
              )}
            </div>
          </div>

          {/* THÔNG TIN */}
          <div className="col-12 col-md-6">
            {/* Danh mục */}
            <span
              style={{
                fontSize: "11px",
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: "1.5px",
                color: "#D10024",
                display: "block",
                marginBottom: "10px",
              }}
            >
              {product.category || "Sản phẩm"}
            </span>

            {/* Tên */}
            <h1
              style={{
                fontSize: "26px",
                fontWeight: "700",
                color: "#1E1F29",
                lineHeight: "1.3",
                marginBottom: "16px",
              }}
            >
              {product.name}
            </h1>

            {/* Sao + lượt đánh giá */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "16px",
              }}
            >
              <div style={{ color: "#F5A623", fontSize: "15px" }}>
                <i className="fa fa-star"></i>
                <i className="fa fa-star"></i>
                <i className="fa fa-star"></i>
                <i className="fa fa-star"></i>
                <i className="fa fa-star-o"></i>
              </div>
              <span style={{ fontSize: "13px", color: "#888" }}>
                (24 đánh giá)
              </span>
              <span
                style={{
                  fontSize: "13px",
                  color: "#28a745",
                  marginLeft: "8px",
                  fontWeight: "600",
                }}
              >
                ✓ Còn hàng
              </span>
            </div>

            {/* Giá */}
            <div
              style={{
                fontSize: "32px",
                fontWeight: "800",
                color: "#D10024",
                marginBottom: "24px",
                letterSpacing: "-0.5px",
              }}
            >
              {product.price ? product.price.toLocaleString("vi-VN") : 0} đ
            </div>

            {/* Mô tả ngắn */}
            <p
              style={{
                fontSize: "14px",
                color: "#666",
                lineHeight: "1.8",
                marginBottom: "24px",
              }}
            >
              {product.description ||
                "Sản phẩm chất lượng cao, thiết kế hiện đại, phù hợp với nhiều phong cách sử dụng."}
            </p>

            <hr style={{ borderColor: "#eee", marginBottom: "24px" }} />

            {/* Chọn số lượng */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "20px",
              }}
            >
              <span
                style={{
                  fontSize: "14px",
                  color: "#555",
                  fontWeight: "600",
                  minWidth: "80px",
                }}
              >
                Số lượng:
              </span>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  border: "1.5px solid #ddd",
                  borderRadius: "8px",
                  overflow: "hidden",
                }}
              >
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={{
                    width: "38px",
                    height: "38px",
                    border: "none",
                    background: "#f5f5f5",
                    fontSize: "18px",
                    cursor: "pointer",
                    color: "#333",
                  }}
                >
                  −
                </button>
                <span
                  style={{
                    width: "48px",
                    textAlign: "center",
                    fontSize: "15px",
                    fontWeight: "600",
                  }}
                >
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  style={{
                    width: "38px",
                    height: "38px",
                    border: "none",
                    background: "#f5f5f5",
                    fontSize: "18px",
                    cursor: "pointer",
                    color: "#333",
                  }}
                >
                  +
                </button>
              </div>
            </div>

            {/* Nút hành động */}
            <div
              style={{
                display: "flex",
                gap: "12px",
                flexWrap: "wrap",
                marginBottom: "20px",
              }}
            >
              <button
                onClick={handleAddCart}
                style={{
                  flex: 1,
                  padding: "14px 20px",
                  backgroundColor: added ? "#28a745" : "#1E1F29",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: "700",
                  fontSize: "13px",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  letterSpacing: "0.5px",
                  transition: "all 0.2s",
                }}
              >
                <i
                  className={`fa ${added ? "fa-check" : "fa-shopping-cart"}`}
                  style={{ marginRight: "8px" }}
                ></i>
                {added ? "Đã thêm!" : "Thêm vào giỏ"}
              </button>

              <button
                onClick={() => alert(`Mua ngay: ${product.name}`)}
                style={{
                  flex: 1,
                  padding: "14px 20px",
                  backgroundColor: "#D10024",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: "700",
                  fontSize: "13px",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  letterSpacing: "0.5px",
                }}
              >
                <i className="fa fa-bolt" style={{ marginRight: "8px" }}></i>
                Mua ngay
              </button>
            </div>

            {/* Mã sản phẩm + yêu thích */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span style={{ fontSize: "13px", color: "#aaa" }}>
                Mã SP:{" "}
                <strong style={{ color: "#555" }}>SP00{product.id}</strong>
              </span>
              <button
                style={{
                  background: "none",
                  border: "1.5px solid #eee",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  cursor: "pointer",
                  fontSize: "13px",
                  color: "#888",
                }}
              >
                <i
                  className="fa fa-heart-o"
                  style={{ marginRight: "6px", color: "#D10024" }}
                ></i>
                Yêu thích
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tab mô tả / thông số */}
      <div
        style={{
          marginTop: "32px",
          background: "#fff",
          borderRadius: "12px",
          boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
          overflow: "hidden",
        }}
      >
        {/* Tab header */}
        <div style={{ display: "flex", borderBottom: "2px solid #eee" }}>
          {[
            { key: "description", label: "Mô tả sản phẩm" },
            { key: "specs", label: "Thông số kỹ thuật" },
            { key: "reviews", label: "Đánh giá (24)" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: "14px 24px",
                border: "none",
                background: "none",
                fontSize: "14px",
                fontWeight: "600",
                cursor: "pointer",
                color: activeTab === tab.key ? "#D10024" : "#888",
                borderBottom:
                  activeTab === tab.key
                    ? "2px solid #D10024"
                    : "2px solid transparent",
                marginBottom: "-2px",
                transition: "all 0.2s",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div style={{ padding: "28px 32px" }}>
          {activeTab === "description" && (
            <p
              style={{
                fontSize: "15px",
                color: "#555",
                lineHeight: "1.9",
                margin: 0,
              }}
            >
              {product.description ||
                "Sản phẩm chất lượng cao với thiết kế hiện đại, phù hợp nhiều phong cách. Chất liệu bền đẹp, an toàn cho người dùng. Được kiểm định chất lượng trước khi xuất xưởng."}
            </p>
          )}
          {activeTab === "specs" && (
            <table
            
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "14px",
              }}
            >
              <tbody>
              {[
                ["Mã sản phẩm", `SP00${product.id}`],
                ["Danh mục", product.category || "—"],
                ["Tình trạng", "Còn hàng"],
                ["Bảo hành", "12 tháng"],
                ["Xuất xứ", "Việt Nam"],
              ].map(([label, value], i) => (
                <tr
                  key={i}
                  style={{
                    borderBottom: "1px solid #f0f0f0",
                    backgroundColor: i % 2 === 0 ? "#fafafa" : "#fff",
                  }}
                >
                  <td
                    style={{
                      padding: "12px 16px",
                      color: "#888",
                      fontWeight: "600",
                      width: "200px",
                    }}
                  >
                    {label}
                  </td>
                  <td style={{ padding: "12px 16px", color: "#333" }}>
                    {value}
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          )}
          {activeTab === "reviews" && (
            <div
              style={{ textAlign: "center", padding: "20px", color: "#aaa" }}
            >
              <i
                className="fa fa-comments-o"
                style={{
                  fontSize: "40px",
                  marginBottom: "12px",
                  display: "block",
                }}
              ></i>
              <p style={{ fontSize: "14px" }}>
                Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
