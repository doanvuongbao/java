"use client";

import Header from "@/components/shop/Header";
import Footer from "@/components/shop/Footer";
import { AuthProvider } from "@/components/context/AuthContext";
import { CartProvider } from "@/components/context/CartContext";
import { ToastProvider } from "@/components/context/ToastContext";

export default function ShopLayout({ children }) {
  return (
    <AuthProvider>
      <CartProvider>
        <ToastProvider>
          <div>
            <link
              href="https://fonts.googleapis.com/css?family=Montserrat:400,500,700"
              rel="stylesheet"
            />
            <link
              type="text/css"
              rel="stylesheet"
              href="/css/bootstrap.min.css"
            />
            <link type="text/css" rel="stylesheet" href="/css/slick.css" />
            <link
              type="text/css"
              rel="stylesheet"
              href="/css/slick-theme.css"
            />
            <link
              type="text/css"
              rel="stylesheet"
              href="/css/nouislider.min.css"
            />
            <link
              rel="stylesheet"
              href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css"
            />
            <link type="text/css" rel="stylesheet" href="/css/style.css" />

            <Header />

            {children}

            <Footer />
          </div>
        </ToastProvider>
      </CartProvider>
    </AuthProvider>
  );
}
