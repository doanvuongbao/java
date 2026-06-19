import Header from "@/components/shop/Header";
import Footer from "@/components/shop/Footer";

export default function ShopLayout({ children }) {
  return (
    <div>
      {/* CSS */}
      <link
        href="https://fonts.googleapis.com/css?family=Montserrat:400,500,700"
        rel="stylesheet"
      />
      <link type="text/css" rel="stylesheet" href="/css/bootstrap.min.css" />
      <link type="text/css" rel="stylesheet" href="/css/slick.css" />
      <link type="text/css" rel="stylesheet" href="/css/slick-theme.css" />
      <link type="text/css" rel="stylesheet" href="/css/nouislider.min.css" />
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css"
      />
      <link type="text/css" rel="stylesheet" href="/css/style.css" />

      <Header />
      {/* NAVIGATION */}
      {/* <nav id="navigation">
        <div className="container">
          <div id="responsive-nav">
            <ul className="main-nav nav navbar-nav">
              <li className="active">
                <a href="/">Home</a>
              </li>
              <li>
                <a href="#">Hot Deals</a>
              </li>
              <li>
                <a href="#">Categories</a>
              </li>
              <li>
                <a href="#">Laptops</a>
              </li>
              <li>
                <a href="#">Smartphones</a>
              </li>
              <li>
                <a href="#">Cameras</a>
              </li>
              <li>
                <a href="#">Accessories</a>
              </li>
            </ul>
          </div>
        </div>
      </nav> */}
      {/* /NAVIGATION */}

      {children}

      <Footer />
    </div>
  );
}
