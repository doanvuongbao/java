"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/context/AuthContext";
import { useCart } from "@/components/context/CartContext";
import { useToast } from "@/components/context/ToastContext";

export default function ShopHomePage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [newProducts, setNewProducts] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [saleProducts, setSaleProducts] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    const enrichWithCategory = async (products) => {
      return Promise.all(
        products.map(async (p) => {
          try {
            const catRes = await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/showById/${p.cat_id}`,
            );
            const catData = await catRes.json();
            return {
              ...p,
              category_name:
                catData.data?.category_name || catData.category_name || "—",
            };
          } catch {
            return { ...p, category_name: "—" };
          }
        }),
      );
    };

    const fetchProducts = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`);
        const data = await res.json();
        const products = data.data || data;

        const productsWithCategory = await enrichWithCategory(products);

        setNewProducts(productsWithCategory.slice(0, 4));
        setTopProducts(productsWithCategory.slice(4, 8));
      } catch (err) {
        console.error(err);
      }
    };

    const fetchSaleProducts = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/saleProducts/4`,
        );
        const data = await res.json();
        const products = data.data || data;

        const productsWithCategory = await enrichWithCategory(products);
        setSaleProducts(productsWithCategory);
      } catch (err) {
        console.error(err);
      }
    };

    fetchProducts();
    fetchSaleProducts();
  }, []);

  useEffect(() => {
    const handleKey = (e) => e.key === "Escape" && setQuickViewProduct(null);
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const handleAddToCart = (product) => {
    if (!isAuthenticated) {
      const returnUrl = encodeURIComponent(window.location.pathname);
      router.push(`/login?returnUrl=${returnUrl}`);
      return;
    }

    const isOnSale = !!product.is_on_sale && product.sale_price;
    addToCart({
      id: product.id,
      name: product.product_name,
      price: isOnSale ? Number(product.sale_price) : Number(product.price),
      image: `${process.env.NEXT_PUBLIC_IMAGES_URL}${product.image}`,
    });

    showToast(`Đã thêm "${product.product_name}" vào giỏ hàng!`);
  };

  const ProductCard = ({ product, onAddToCart }) => {
    const isOnSale = !!product.is_on_sale && product.sale_price;
    const percentOff = isOnSale
      ? Math.round(((product.price - product.sale_price) / product.price) * 100)
      : 0;

    return (
      <div className="product">
        <div className="product-img" style={{ position: "relative" }}>
          {isOnSale && (
            <span
              style={{
                position: "absolute",
                top: "10px",
                left: "10px",
                backgroundColor: "#D10024",
                color: "#fff",
                fontSize: "12px",
                fontWeight: "700",
                padding: "3px 8px",
                borderRadius: "4px",
                zIndex: 1,
              }}
            >
              -{percentOff}%
            </span>
          )}
          <img
            src={`${process.env.NEXT_PUBLIC_IMAGES_URL}${product.image}`}
            alt={product.product_name}
          />
        </div>
        <div className="product-body">
          <p className="product-category" style={{ fontSize: "9px" }}>
            {product.category_name || "—"}
          </p>
          <h3 className="product-name">
            <Link href={`/products/${product.slug}`}>
              {product.product_name}
            </Link>
          </h3>
          {isOnSale ? (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <h4 className="product-price" style={{ margin: 0 }}>
                {Number(product.sale_price).toLocaleString("vi-VN")} đ
              </h4>
              <span
                style={{
                  fontSize: "13px",
                  color: "#999",
                  textDecoration: "line-through",
                }}
              >
                {Number(product.price).toLocaleString("vi-VN")} đ
              </span>
            </div>
          ) : (
            <h4 className="product-price">
              {Number(product.price).toLocaleString("vi-VN")} đ
            </h4>
          )}
          <div className="product-rating">
            <i className="fa fa-star"></i>
            <i className="fa fa-star"></i>
            <i className="fa fa-star"></i>
            <i className="fa fa-star"></i>
            <i className="fa fa-star-o"></i>
          </div>
          <div className="product-btns">
            <button className="add-to-wishlist">
              <i className="fa fa-heart-o"></i>
              <span className="tooltipp">Yêu thích</span>
            </button>
            <button className="add-to-compare">
              <i className="fa fa-exchange"></i>
              <span className="tooltipp">So sánh</span>
            </button>
            <button
              className="quick-view"
              onClick={() => setQuickViewProduct(product)}
            >
              <i className="fa fa-eye"></i>
              <span className="tooltipp">Xem nhanh</span>
            </button>
          </div>
        </div>
        <div className="add-to-cart">
          <button
            className="add-to-cart-btn"
            onClick={() => onAddToCart(product)}
          >
            <i className="fa fa-shopping-cart"></i> Thêm vào giỏ hàng
          </button>
        </div>
      </div>
    );
  };

  const ProductWidget = ({ product }) => (
    <div className="product-widget">
      <div className="product-img">
        <img
          src={`${process.env.NEXT_PUBLIC_IMAGES_URL}${product.image}`}
          alt={product.product_name}
        />
      </div>
      <div className="product-body">
        <p className="product-category">{product.category_name}</p>
        <h3 className="product-name">
          <Link href={`/products/${product.slug}`}>{product.product_name}</Link>
        </h3>
        <h4 className="product-price">
          {Number(product.price).toLocaleString("vi-VN")} đ
        </h4>
      </div>
    </div>
  );

  const QuickViewModal = ({ product, onClose, onAddToCart }) => {
    if (!product) return null;
    return (
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          backgroundColor: "rgba(0,0,0,0.6)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            backgroundColor: "#fff",
            borderRadius: "12px",
            maxWidth: "750px",
            width: "100%",
            display: "flex",
            gap: "0",
            overflow: "hidden",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            position: "relative",
          }}
        >
          <button
            onClick={onClose}
            style={{
              position: "absolute",
              top: "12px",
              right: "16px",
              background: "none",
              border: "none",
              fontSize: "24px",
              cursor: "pointer",
              color: "#888",
              lineHeight: 1,
              zIndex: 1,
            }}
          >
            ×
          </button>

          <div
            style={{
              width: "45%",
              backgroundColor: "#f8f8f8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "30px",
            }}
          >
            <img
              src={`${process.env.NEXT_PUBLIC_IMAGES_URL}${product.image}`}
              alt={product.product_name}
              style={{
                maxWidth: "100%",
                maxHeight: "320px",
                objectFit: "contain",
              }}
              onError={(e) => (e.target.src = "/img/placeholder.png")}
            />
          </div>

          <div style={{ width: "55%", padding: "36px 30px 30px" }}>
            <p
              style={{
                fontSize: "12px",
                color: "#999",
                textTransform: "uppercase",
                letterSpacing: "1px",
                marginBottom: "8px",
              }}
            >
              Danh mục: {product.category_name || "—"}
            </p>
            <h2
              style={{
                fontSize: "20px",
                fontWeight: "700",
                color: "#1E1F29",
                marginBottom: "12px",
                lineHeight: "1.4",
              }}
            >
              {product.product_name}
            </h2>
            <div
              style={{
                fontSize: "24px",
                fontWeight: "700",
                color: "#D10024",
                marginBottom: "16px",
              }}
            >
              {Number(product.price).toLocaleString("vi-VN")} đ
            </div>

            <div
              style={{
                marginBottom: "16px",
                color: "#F5A623",
                fontSize: "16px",
              }}
            >
              <i className="fa fa-star"></i>
              <i className="fa fa-star"></i>
              <i className="fa fa-star"></i>
              <i className="fa fa-star"></i>
              <i className="fa fa-star-o"></i>
              <span
                style={{ fontSize: "13px", color: "#888", marginLeft: "8px" }}
              >
                (24 đánh giá)
              </span>
            </div>

            <p
              style={{
                fontSize: "14px",
                color: "#666",
                lineHeight: "1.7",
                marginBottom: "24px",
              }}
            >
              {product.description ||
                "Sản phẩm chất lượng cao, thiết kế hiện đại, phù hợp với nhiều phong cách."}
            </p>

            <hr style={{ borderColor: "#eee", marginBottom: "20px" }} />

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button
                style={{
                  flex: 1,
                  padding: "12px",
                  backgroundColor: "#D10024",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  fontWeight: "700",
                  fontSize: "13px",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  letterSpacing: "0.5px",
                }}
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
              >
                <i
                  className="fa fa-shopping-cart"
                  style={{ marginRight: "8px" }}
                ></i>
                Thêm vào giỏ
              </button>

              <Link
                href={`/products/${product.slug || product.id}`}
                style={{
                  flex: 1,
                  padding: "12px",
                  backgroundColor: "#1E1F29",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  fontWeight: "700",
                  fontSize: "13px",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  letterSpacing: "0.5px",
                  textDecoration: "none",
                  textAlign: "center",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <i className="fa fa-eye" style={{ marginRight: "8px" }}></i>
                Xem chi tiết
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* SHOP BANNERS */}
      <div className="section">
        <div className="container">
          <div className="row">
            <div className="col-md-4 col-xs-6">
              <div className="shop">
                <div className="shop-img">
                  <img src="/img/shop01.png" alt="" />
                </div>
                <div className="shop-body">
                  <h3>
                    Laptop
                    <br />
                    Collection
                  </h3>
                  <a href="#" className="cta-btn">
                    Shop now <i className="fa fa-arrow-circle-right"></i>
                  </a>
                </div>
              </div>
            </div>
            <div className="col-md-4 col-xs-6">
              <div className="shop">
                <div className="shop-img">
                  <img src="/img/shop03.png" alt="" />
                </div>
                <div className="shop-body">
                  <h3>
                    Accessories
                    <br />
                    Collection
                  </h3>
                  <a href="#" className="cta-btn">
                    Shop now <i className="fa fa-arrow-circle-right"></i>
                  </a>
                </div>
              </div>
            </div>
            <div className="col-md-4 col-xs-6">
              <div className="shop">
                <div className="shop-img">
                  <img src="/img/shop02.png" alt="" />
                </div>
                <div className="shop-body">
                  <h3>
                    Cameras
                    <br />
                    Collection
                  </h3>
                  <a href="#" className="cta-btn">
                    Shop now <i className="fa fa-arrow-circle-right"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* NEW PRODUCTS */}
      <div className="section">
        <div className="container">
          <div className="row">
            <div className="col-md-12">
              <div className="section-title">
                <h3 className="title">Sản Phẩm Mới</h3>
                <div className="section-nav">
                  <ul className="section-tab-nav tab-nav">
                    <li className="active">
                      <a href="#">Laptops</a>
                    </li>
                    <li>
                      <a href="#">Smartphones</a>
                    </li>
                    <li>
                      <a href="#">Cameras</a>
                    </li>
                    <li>
                      <a href="#">Accessories</a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="col-md-12">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: "20px",
                }}
              >
                {newProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* HOT DEAL */}
      <div id="hot-deal" className="section">
        <div className="container">
          <div className="row">
            <div className="col-md-12">
              <div className="hot-deal">
                <ul className="hot-deal-countdown">
                  <li>
                    <div>
                      <h3>02</h3>
                      <span>Days</span>
                    </div>
                  </li>
                  <li>
                    <div>
                      <h3>10</h3>
                      <span>Hours</span>
                    </div>
                  </li>
                  <li>
                    <div>
                      <h3>34</h3>
                      <span>Mins</span>
                    </div>
                  </li>
                  <li>
                    <div>
                      <h3>60</h3>
                      <span>Secs</span>
                    </div>
                  </li>
                </ul>
                <h2 className="text-uppercase">hot deal this week</h2>
                <p>New Collection Up to 50% OFF</p>
                <a className="primary-btn cta-btn" href="#">
                  Shop now
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TOP SELLING */}
      <div className="section">
        <div className="container">
          <div className="row">
            <div className="col-md-12">
              <div className="section-title">
                <h3 className="title">Bán Chạy Nhất</h3>
                <div className="section-nav">
                  <ul className="section-tab-nav tab-nav">
                    <li className="active">
                      <a href="#">Laptops</a>
                    </li>
                    <li>
                      <a href="#">Smartphones</a>
                    </li>
                    <li>
                      <a href="#">Cameras</a>
                    </li>
                    <li>
                      <a href="#">Accessories</a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="col-md-12">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: "20px",
                }}
              >
                {topProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SALE PRODUCTS */}
      <div className="section">
        <div className="container">
          <div className="row">
            <div className="col-md-12">
              <div className="section-title">
                <h3 className="title">Sản Phẩm Sale</h3>
                <div className="section-nav">
                  <ul className="section-tab-nav tab-nav">
                    <li className="active">
                      <a href="#">Laptops</a>
                    </li>
                    <li>
                      <a href="#">Smartphones</a>
                    </li>
                    <li>
                      <a href="#">Cameras</a>
                    </li>
                    <li>
                      <a href="#">Accessories</a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="col-md-12">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: "20px",
                }}
              >
                {saleProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TOP SELLING WIDGETS */}
      <div className="section">
        <div className="container">
          <div className="row">
            {[0, 1, 2].map((colIndex) => (
              <div className="col-md-4" key={colIndex}>
                <div className="section-title">
                  <h4 className="title">Hot Nhất</h4>
                </div>
                {topProducts.slice(colIndex, colIndex + 3).map((p) => (
                  <ProductWidget key={p.id} product={p} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* NEWSLETTER */}
      <div id="newsletter" className="section">
        <div className="container">
          <div className="row">
            <div className="col-md-12">
              <div className="newsletter">
                <p>
                  Sign Up for the <strong>NEWSLETTER</strong>
                </p>
                <form>
                  <input
                    className="input"
                    type="email"
                    placeholder="Enter Your Email"
                  />
                  <button className="newsletter-btn">
                    <i className="fa fa-envelope"></i> Subscribe
                  </button>
                </form>
                <ul className="newsletter-follow">
                  <li>
                    <a href="#">
                      <i className="fa fa-facebook"></i>
                    </a>
                  </li>
                  <li>
                    <a href="#">
                      <i className="fa fa-twitter"></i>
                    </a>
                  </li>
                  <li>
                    <a href="#">
                      <i className="fa fa-instagram"></i>
                    </a>
                  </li>
                  <li>
                    <a href="#">
                      <i className="fa fa-pinterest"></i>
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
