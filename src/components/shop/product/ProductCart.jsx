"use client";

export default function ProductCard({ product }) {
  if (!product) return null;

  return (
    <div className="card h-100 shadow-sm border-light">
      <div
        className="card-img-top bg-light d-flex align-items-center justify-content-center"
        style={{ height: "180px", overflow: "hidden" }}
      >
        {product.image ? (
          <img
            src={`${process.env.NEXT_PUBLIC_IMAGES_URL}${product.image}`}
            alt={product.product_name}
            className="img-fluid"
            style={{
              maxHeight: "100%",
              maxWidth: "100%",
              objectFit: "contain",
            }}
          />
        ) : (
          <span className="text-muted small fw-bold">No Image</span>
        )}
      </div>

      {/* THÔNG TIN CHỮ & GIÁ */}
      <div className="card-body d-flex flex-column justify-content-between text-center">
        <div>
          {/* Danh mục sản phẩm */}
          <p
            className="text-uppercase text-muted small mb-1 fw-semibold"
            style={{ letterSpacing: "0.5px", fontSize: "7px" }}
          >
            {product.category_name || "Uncategorized"}
          </p>

          {/* Tên sản phẩm */}
          <h3
            className="card-title h6 fw-bold mb-2"
            style={{
              height: "38px",
              overflow: "hidden",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              lineHeight: "1.4",
            }}
          >
            <a
              href={`/products/${product.slug || product.id}`}
              className="text-dark text-decoration-none"
              style={{ transition: "color 0.2s" }}
              onMouseEnter={(e) => (e.target.style.color = "#D10024")}
              onMouseLeave={(e) => (e.target.style.color = "#2B2D42")}
            >
              {product.product_name}
            </a>
          </h3>

          {/* Giá tiền sản phẩm */}
          <p
            className="fw-bold mb-3"
            style={{ color: "#D10024", fontSize: "16px" }}
          >
            {product.price ? product.price.toLocaleString("vi-VN") : 0} đ
          </p>
        </div>

        {/* NÚT THÊM VÀO GIỎ HÀNG */}
        <button
          onClick={() => alert(`Đã thêm vào giỏ: ${product.product_name}`)}
          className="btn btn-dark w-100 fw-bold text-uppercase rounded-pill py-2"
          style={{
            fontSize: "12px",
            backgroundColor: "#1E1F29",
            border: "none",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = "#D10024";
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = "#1E1F29";
          }}
        >
          <i className="fa fa-shopping-cart me-2"></i> Thêm vào giỏ
        </button>
      </div>
    </div>
  );
}
