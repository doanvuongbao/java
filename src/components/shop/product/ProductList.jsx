"use client";

import ProductCard from "./ProductCart";
export default function ProductList({ products }) {
  // Phòng trường hợp mảng dữ liệu trống
  if (!products || products.length === 0) {
    return (
      <div className="text-center text-muted my-5">Không có sản phẩm nào.</div>
    );
  }

  return (
    <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4 py-3">
      {products.map((item) => (
        <div className="col" key={item.id}>
          <ProductCard product={item} />
        </div>
      ))}
    </div>
  );
}
