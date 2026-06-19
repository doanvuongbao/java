import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-dark text-secondary">
      {/* TOP FOOTER */}
      <div className="container py-5">
        <div className="row g-4">
          {/* ABOUT */}
          <div className="col-md-3 col-sm-6">
            <h5
              className="text-white fw-bold text-uppercase mb-3"
              style={{ letterSpacing: "0.5px" }}
            >
              About Us
            </h5>
            <p className="small">
              Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do
              eiusmod tempor incididunt ut.
            </p>
            <ul className="list-unstyled small">
              <li className="mb-2">📍 1734 Stonecoal Road</li>
              <li className="mb-2">📞 +021-95-51-84</li>
              <li className="mb-2">✉ email@email.com</li>
            </ul>
          </div>

          {/* CATEGORIES */}
          <div className="col-md-3 col-sm-6">
            <h5
              className="text-white fw-bold text-uppercase mb-3"
              style={{ letterSpacing: "0.5px" }}
            >
              Categories
            </h5>
            <ul className="list-unstyled small">
              {[
                "Hot deals",
                "Laptops",
                "Smartphones",
                "Cameras",
                "Accessories",
              ].map((item) => (
                <li key={item} className="mb-2">
                  <Link
                    href="#"
                    className="text-secondary text-decoration-none footer-link"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* INFORMATION */}
          <div className="col-md-3 col-sm-6">
            <h5
              className="text-white fw-bold text-uppercase mb-3"
              style={{ letterSpacing: "0.5px" }}
            >
              Information
            </h5>
            <ul className="list-unstyled small">
              {[
                "About Us",
                "Contact Us",
                "Privacy Policy",
                "Orders and Returns",
                "Terms & Conditions",
              ].map((item) => (
                <li key={item} className="mb-2">
                  <Link
                    href="#"
                    className="text-secondary text-decoration-none footer-link"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* SERVICE */}
          <div className="col-md-3 col-sm-6">
            <h5
              className="text-white fw-bold text-uppercase mb-3"
              style={{ letterSpacing: "0.5px" }}
            >
              Service
            </h5>
            <ul className="list-unstyled small">
              {[
                "My Account",
                "View Cart",
                "Wishlist",
                "Track My Order",
                "Help",
              ].map((item) => (
                <li key={item} className="mb-2">
                  <Link
                    href="#"
                    className="text-secondary text-decoration-none footer-link"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* BOTTOM FOOTER */}
      <div
        className="border-top border-secondary py-3"
        style={{ background: "#0d0d1a" }}
      >
        <div className="container">
          <div className="d-flex flex-column align-items-center gap-2">
            <div className="d-flex flex-wrap justify-content-center gap-2">
              {["VISA", "CARD", "PayPal", "Master", "Discover", "AMEX"].map(
                (p) => (
                  <span
                    key={p}
                    className="badge border border-secondary text-secondary fw-bold px-3 py-2"
                    style={{ background: "#1a1a2e", fontSize: "11px" }}
                  >
                    {p}
                  </span>
                ),
              )}
            </div>
            <p className="small mb-0" style={{ color: "#6b7280" }}>
              Copyright © {new Date().getFullYear()} All rights reserved
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
