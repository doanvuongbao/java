import axiosClient from "./axiosClient";

export async function getAllProducts() {
  const res = await axiosClient.get("/products");
  return res.data;
}
const products = [
  {
    id: 101,
    name: "iPhone 15",
    price: 25000,
    category: "Mobile",
    stock: 10,
    image: "hinh.jpg",
  },
  {
    id: 102,
    name: "MacBook M3",
    price: 45000,
    category: "Laptop",
    stock: 0,
    image: "hinh.jpg",
  },
  {
    id: 103,
    name: "iPad Pro",
    price: 20000,
    category: "Tablet",
    stock: 5,
    image: "hinh.jpg",
  },
  {
    id: 104,
    name: "Samsung S23",
    price: 18000,
    category: "Mobile",
    stock: 8,
    image: "hinh.jpg",
  },
  {
    id: 105,
    name: "Chuột Logitech",
    price: 500,
    category: "Accessory",
    stock: 15,
    image: "hinh.jpg",
  },
];

export function filterByCategory(products, category) {
  return products.filter((item) => item.category === category);
}

export function filterByPriceRange(products, min, max) {
  return products.filter((item) => item.price >= min && item.price <= max);
}

export function searchProducts(products, keyword) {
  const normalizedKeyword = keyword.trim().toLowerCase();
  return products.filter((item) =>
    item.name.toLowerCase().includes(normalizedKeyword),
  );
}

export function sortByPrice(products, order) {
  return [...products].sort((a, b) =>
    order === "asc" ? a.price - b.price : b.price - a.price,
  );
}
