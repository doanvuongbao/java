"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductList from "@/components/shop/product/ProductList";
import Pagination from "@/components/shop/product/Pagination";
import API_CONFIG from "@/config/api";

const PER_PAGE = 8;

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const keyword = searchParams.get("keyword") || "";
  const categoryId = searchParams.get("category_id") || "";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setLoading(true);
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

        // --- Lọc theo keyword và category_id ---
        let filtered = productsWithCategory;

        if (keyword.trim()) {
          const kw = keyword.trim().toLowerCase();
          filtered = filtered.filter((p) =>
            (p.product_name || "").toLowerCase().includes(kw),
          );
        }

        if (categoryId) {
          filtered = filtered.filter(
            (p) => String(p.cat_id) === String(categoryId),
          );
        }

        setProducts(filtered);
        setCurrentPage(1); // reset về trang 1 mỗi khi lọc lại
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi fetch:", err);
        setLoading(false);
      });
  }, [keyword, categoryId]);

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
        <h3 className="title">
          📦 Danh Sách Sản Phẩm
          {keyword && <span> — Kết quả cho "{keyword}"</span>}
        </h3>
      </div>

      <p className="text-muted small mb-3">
        Hiển thị {products.length === 0 ? 0 : start + 1}–
        {Math.min(start + PER_PAGE, products.length)} / {products.length} sản
        phẩm
      </p>

      {products.length === 0 ? (
        <p>Không tìm thấy sản phẩm phù hợp.</p>
      ) : (
        <>
          <ProductList products={currentProducts} />
          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  );
}
