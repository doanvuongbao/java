"use client";
import Menu from "./Menu";

export default function Header() {
  return (
    <header id="header" style={{ fontFamily: "sans-serif" }}>
      {/* --- 1. TOP HEADER --- */}
      <div
        id="top-header"
        style={{ background: "#1E1F29", padding: "10px 0", color: "#B9BABC" }}
      >
        <div
          className="container"
          style={{
            display: "flex",
            justifyContent: "space-between",
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "0 15px",
          }}
        >
          <ul
            className="header-links pull-left"
            style={{
              display: "flex",
              gap: "20px",
              listStyle: "none",
              margin: 0,
              padding: 0,
            }}
          >
            <li>
              <a
                href="#"
                style={{
                  color: "inherit",
                  textDecoration: "none",
                  fontSize: "12px",
                }}
              >
                <i
                  className="fa fa-phone"
                  style={{ color: "#D10024", marginRight: "5px" }}
                ></i>{" "}
                +021-95-51-84
              </a>
            </li>
            <li>
              <a
                href="#"
                style={{
                  color: "inherit",
                  textDecoration: "none",
                  fontSize: "12px",
                }}
              >
                <i
                  className="fa fa-envelope-o"
                  style={{ color: "#D10024", marginRight: "5px" }}
                ></i>{" "}
                email@email.com
              </a>
            </li>
            <li>
              <a
                href="#"
                style={{
                  color: "inherit",
                  textDecoration: "none",
                  fontSize: "12px",
                }}
              >
                <i
                  className="fa fa-map-marker"
                  style={{ color: "#D10024", marginRight: "5px" }}
                ></i>{" "}
                1734 Stonecoal Road
              </a>
            </li>
          </ul>
          <ul
            className="header-links pull-right"
            style={{
              display: "flex",
              gap: "20px",
              listStyle: "none",
              margin: 0,
              padding: 0,
            }}
          >
            <li>
              <a
                href="#"
                style={{
                  color: "inherit",
                  textDecoration: "none",
                  fontSize: "12px",
                }}
              >
                <i
                  className="fa fa-dollar"
                  style={{ color: "#D10024", marginRight: "5px" }}
                ></i>{" "}
                USD
              </a>
            </li>
            <li>
              <a
                href="#"
                style={{
                  color: "inherit",
                  textDecoration: "none",
                  fontSize: "12px",
                }}
              >
                <i
                  className="fa fa-user-o"
                  style={{ color: "#D10024", marginRight: "5px" }}
                ></i>{" "}
                My Account
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* --- 2. MAIN HEADER --- */}
      <div id="main-header" style={{ background: "#15161D" }}>
        <div
          className="container"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 0",
            maxWidth: "1200px",
            margin: "0 auto",
            paddingLeft: "15px",
            paddingRight: "15px",
          }}
        >
          {/* LOGO */}
          <div className="header-logo">
            <a href="/" className="logo">
              <img
                src="/img/logo.png"
                alt="Electro"
                style={{ display: "block" }}
              />
            </a>
          </div>

          {/* SEARCH BAR */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              border: "1px solid #e4e4e4",
              borderRadius: "40px",
              overflow: "hidden",
              width: "500px",
              background: "white",
            }}
          >
            <select
              style={{
                border: "none",
                outline: "none",
                padding: "0 15px",
                height: "40px",
                background: "white",
                cursor: "pointer",
                borderRight: "1px solid #e4e4e4",
                fontSize: "14px",
              }}
            >
              <option value="0">All Categories</option>
              <option value="1">Laptops</option>
              <option value="2">Smartphones</option>
            </select>

            <input
              type="text"
              placeholder="Search here"
              style={{
                border: "none",
                outline: "none",
                padding: "0 15px",
                height: "40px",
                flex: 1,
                fontSize: "14px",
              }}
            />

            <button
              style={{
                background: "#D10024",
                color: "white",
                border: "none",
                padding: "0 30px",
                height: "40px",
                borderRadius: "0 40px 40px 0",
                cursor: "pointer",
                fontWeight: "700",
                fontSize: "14px",
              }}
            >
              Search
            </button>
          </div>

          {/* WISHLIST & CART */}
          <div style={{ display: "flex", alignItems: "center", gap: "30px" }}>
            {/* Wishlist */}
            <div style={{ position: "relative" }}>
              <a
                href="#"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  color: "white",
                  textDecoration: "none",
                }}
              >
                <i className="fa fa-heart-o" style={{ fontSize: "22px" }}></i>
                <span style={{ fontSize: "10px", marginTop: "4px" }}>
                  Your Wishlist
                </span>
                <div
                  style={{
                    position: "absolute",
                    top: "-8px",
                    right: "-8px",
                    background: "#D10024",
                    color: "white",
                    borderRadius: "50%",
                    width: "18px",
                    height: "18px",
                    fontSize: "11px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "700",
                  }}
                >
                  2
                </div>
              </a>
            </div>

            {/* Cart */}
            <div style={{ position: "relative" }}>
              <a
                href="/cart"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  color: "white",
                  textDecoration: "none",
                }}
              >
                <i
                  className="fa fa-shopping-cart"
                  style={{ fontSize: "22px" }}
                ></i>
                <span style={{ fontSize: "10px", marginTop: "4px" }}>
                  Your Cart
                </span>
                <div
                  style={{
                    position: "absolute",
                    top: "-8px",
                    right: "-8px",
                    background: "#D10024",
                    color: "white",
                    borderRadius: "50%",
                    width: "18px",
                    height: "18px",
                    fontSize: "11px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "700",
                  }}
                >
                  3
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* --- 3. NEW NAVIGATION NAVIGATION (Thay thế hoàn toàn phần menu dọc/cũ bằng menu động mới) --- */}
      <div
        id="navigation"
        style={{
          background: "#FFFFFF",
          borderBottom: "3px solid #D10024", // Viền đỏ đặc trưng ở dưới cùng thanh điều hướng
          borderTop: "1px solid #E4E4E4",
        }}
      >
        <div
          className="container"
          style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 15px" }}
        >
          {/* Gọi Menu động gồm: Trang chủ - Sản phẩm - Bài viết - Liên hệ */}
          <Menu />
        </div>
      </div>
    </header>
  );
}
