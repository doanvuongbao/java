"use client";

import { useEffect, useState } from "react";
import ProductList from "@/components/shop/product/ProductList";
import Pagination from "@/components/shop/product/Pagination";
import API_CONFIG from "@/config/api";

const PER_PAGE = 8;

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetch(`${API_CONFIG.BASE_URL}/products`, {
      headers: API_CONFIG.headers,
    })
      .then((res) => res.json())
      .then(async (data) => {
        const productsWithCategory = await Promise.all(
          data.map(async (p) => {
            try {
              const catRes = await fetch(
                `${API_CONFIG.BASE_URL}/showById/${p.cat_id}`,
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
        setProducts(productsWithCategory);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi fetch:", err);
        setLoading(false);
      });
  }, []);

  const totalPages = Math.ceil(products.length / PER_PAGE);
  const start = (currentPage - 1) * PER_PAGE;
  const currentProducts = products.slice(start, start + PER_PAGE);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) return <p>Đang tải...</p>;

  return (
    <div className="container" style={{ padding: "20px", minHeight: "600px" }}>
      <div className="section-title">
        <h3 className="title">📦 Danh Sách Sản Phẩm</h3>
      </div>

      <p className="text-muted small mb-3">
        Hiển thị {start + 1}–{Math.min(start + PER_PAGE, products.length)} /{" "}
        {products.length} sản phẩm
      </p>

      <ProductList products={currentProducts} />

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}
