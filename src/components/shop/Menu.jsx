// src/components/shop/Menu.jsx
"use client";

import { shopMenu } from "../../data/menu"; // Đảm bảo đường dẫn đúng đến file data chứa mảng

export default function Menu() {
  return (
    <nav style={{ width: "100%" }}>
      <ul
        style={{
          display: "flex",
          gap: "35px",
          listStyle: "none",
          margin: 0,
          padding: "15px 0" /* Tạo khoảng cách đệm trên dưới thoáng hơn */,
          alignItems: "center",
        }}
      >
        {shopMenu.map((item, index) => (
          <li key={index} style={{ position: "relative" }}>
            <a
              href={item.link}
              style={{
                color: "#2B2D42", // Màu chữ tối lịch sự trên nền trắng
                textDecoration: "none",
                fontSize: "14px",
                fontWeight: "700",
                textTransform: "uppercase", // Chữ in hoa chuẩn template
                display: "block",
                paddingBottom: "5px",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.color = "#D10024"; // Hover đổi sang màu đỏ thương hiệu
                if (e.target.nextSibling)
                  e.target.nextSibling.style.width = "100%";
              }}
              onMouseLeave={(e) => {
                e.target.style.color = "#2B2D42";
                if (e.target.nextSibling)
                  e.target.nextSibling.style.width = "0";
              }}
            >
              {item.name}
            </a>
            {/* Thanh gạch đỏ nhỏ tinh tế chạy dưới chân chữ khi hover */}
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                width: "0",
                height: "2px",
                background: "#D10024",
                transition: "width 0.2s ease",
              }}
            ></div>
          </li>
        ))}
      </ul>
    </nav>
  );
}
