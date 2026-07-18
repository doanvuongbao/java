"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Menu from "./Menu";
import { useAuth } from "@/components/context/AuthContext";
import { useCart } from "@/components/context/CartContext";

const linkStyle = {
  color: "inherit",
  textDecoration: "none",
  fontSize: "12px",
};

function AuthLinks() {
  const { isAuthenticated, user, loading, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  if (loading) return null;

  if (isAuthenticated) {
    return (
      <>
        <li>
          <Link href="/profile" style={linkStyle}>
            <i
              className="fa fa-user-o"
              style={{ color: "#D10024", marginRight: "5px" }}
            ></i>
            {user?.name || user?.username || "Người dùng"}
          </Link>
        </li>
        <li>
          <button
            onClick={handleLogout}
            style={{
              ...linkStyle,
              background: "none",
              border: "none",
              padding: 0,
              cursor: "pointer",
            }}
          >
            <i
              className="fa fa-sign-out"
              style={{ color: "#D10024", marginRight: "5px" }}
            ></i>
            Đăng xuất
          </button>
        </li>
      </>
    );
  }

  return (
    <>
      <li>
        <Link href="/login" style={linkStyle}>
          <i
            className="fa fa-user-o"
            style={{ color: "#D10024", marginRight: "5px" }}
          ></i>
          Đăng nhập
        </Link>
      </li>
      <li>
        <Link href="/register" style={linkStyle}>
          <i
            className="fa fa-user-plus"
            style={{ color: "#D10024", marginRight: "5px" }}
          ></i>
          Đăng ký
        </Link>
      </li>
    </>
  );
}

function SearchBar() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [categoryId, setCategoryId] = useState("0");

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/activeCategories`)
      .then((res) => res.json())
      .then((data) => setCategories(data?.data || data || []))
      .catch(() => setCategories([]));
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("keyword", keyword.trim());
    if (categoryId && categoryId !== "0") params.set("category_id", categoryId);
    router.push(`/products?${params.toString()}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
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
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
        style={{
          border: "none",
          outline: "none",
          padding: "0 15px",
          height: "40px",
          background: "white",
          cursor: "pointer",
          borderRight: "1px solid #e4e4e4",
          fontSize: "14px",
          maxWidth: "160px",
        }}
      >
        <option value="0">All Categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.category_name || c.name}
          </option>
        ))}
      </select>

      <input
        type="text"
        placeholder="Search here"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        onKeyDown={handleKeyDown}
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
        onClick={handleSearch}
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
  );
}

export default function Header() {
  const { totalItems } = useCart();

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
              <a href="#" style={linkStyle}>
                <i
                  className="fa fa-phone"
                  style={{ color: "#D10024", marginRight: "5px" }}
                ></i>{" "}
                +021-95-51-84
              </a>
            </li>
            <li>
              <a href="#" style={linkStyle}>
                <i
                  className="fa fa-envelope-o"
                  style={{ color: "#D10024", marginRight: "5px" }}
                ></i>{" "}
                email@email.com
              </a>
            </li>
            <li>
              <a href="#" style={linkStyle}>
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
              <a href="#" style={linkStyle}>
                <i
                  className="fa fa-dollar"
                  style={{ color: "#D10024", marginRight: "5px" }}
                ></i>{" "}
                USD
              </a>
            </li>
            <AuthLinks />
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
          <div className="header-logo">
            <a href="/" className="logo">
              <img
                src="/img/logo.png"
                alt="Electro"
                style={{ display: "block" }}
              />
            </a>
          </div>

          <SearchBar />

          <div style={{ display: "flex", alignItems: "center", gap: "30px" }}>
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
                  {totalItems}
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* --- 3. NEW NAVIGATION --- */}
      <div
        id="navigation"
        style={{
          background: "#FFFFFF",
          borderBottom: "3px solid #D10024",
          borderTop: "1px solid #E4E4E4",
        }}
      >
        <div
          className="container"
          style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 15px" }}
        >
          <Menu />
        </div>
      </div>
    </header>
  );
}
