import Header from "@/components/shop/Header";
import Footer from "@/components/shop/Footer";

export default function ShopLayout({ children }) {
  return (
    <div className="shop-layout">
      <main id="main-content" style={{ minHeight: "600px" }}>
        {children}
      </main>
    </div>
  );
}
