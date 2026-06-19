"use client";

import { useEffect, useState } from "react";
import { useParams, notFound } from "next/navigation";
import ProductDetail from "@/components/shop/product/ProductDetail";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/showDetails/${slug}`,
        );
        if (!res.ok) {
          setError(true);
          return;
        }
        const data = await res.json();
        const raw = data.data || data;
        let categoryName = "—";
        if (raw.cat_id) {
          try {
            const catRes = await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/showById/${raw.cat_id}`,
            );
            const catData = await catRes.json();

            categoryName =
              catData.data?.category_name || catData.category_name || "—";
          } catch {
            categoryName = "—";
          }
        }
        setProduct({
          id: raw.id,
          name: raw.product_name,
          price: Number(raw.price),
          image: `${process.env.NEXT_PUBLIC_IMAGES_URL}${raw.image}`,
          description: raw.description,
          category: categoryName,
        });
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (slug) fetchProduct();
  }, [slug]);

  if (loading) return <div className="text-center my-5">Đang tải...</div>;
  if (error)
    return (
      <div className="text-center my-5 text-danger">
        Không tìm thấy sản phẩm.
      </div>
    );

  return <ProductDetail product={product} />;
}
