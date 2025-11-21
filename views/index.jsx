import React from "react";
import "./style.css"; // adjust path

// import FlashMessages from "./FlashMessages"; // create this component

function Home({
  user,
  featuredProducts = [],
  allProducts = []
}) {
  return (
    <div>
      <header>
        <nav className="container">
          <div className="logo">
            <a href="/" style={{ color: "white", textDecoration: "none" }}>
              StatueStore
            </a>
          </div>

          <ul className="nav-links">
            <li><a href="/">Home</a></li>
            <li><a href="/products">Products</a></li>

            {user && user.isAdmin && (
              <li><a href="/admin/dashboard">Admin Dashboard</a></li>
            )}
          </ul>

          <div className="user-info">
            {user ? (
              <>
                {user.profilePicture && (
                  <img
                    src={user.profilePicture}
                    alt={user.name}
                    className="user-avatar"
                  />
                )}

                <span>Welcome, {user.name}</span>
                <a href="/auth/logout" className="btn btn-primary">
                  Logout
                </a>
              </>
            ) : (
              <a href="/login" className="btn btn-primary">
                Login
              </a>
            )}
          </div>
        </nav>
      </header>

      <main>
        <div className="hero">
          <div className="container">
            <h1>Premium Statues & Sculptures</h1>
            <p>
              Discover our exquisite collection of handcrafted statues and
              sculptures. Each piece tells a story and brings elegance to
              your space.
            </p>
            <a href="/products" className="btn btn-primary">
              Browse Collection
            </a>
          </div>
        </div>

        <div className="container">

          {/* Flash Messages Component (replace with your own) */}
          {/* <FlashMessages /> */}

          {/* Featured Products */}
          {featuredProducts && featuredProducts.length > 0 && (
            <section>
              <h2 className="section-title">Featured Products</h2>

              <div className="product-grid">
                {featuredProducts.map((product) => (
                  <div className="product-card" key={product._id}>
                    {product.featured && (
                      <span className="featured-badge">Featured</span>
                    )}

                    {product.images && product.images.length > 0 ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="product-image"
                      />
                    ) : (
                      <div
                        className="product-image"
                        style={{
                          background: "#f8f9fa",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#6c757d",
                        }}
                      >
                        No Image Available
                      </div>
                    )}

                    <div className="product-info">
                      <h3 className="product-title">{product.name}</h3>
                      <div className="product-price">
                        ${product.price?.toFixed(2)}
                      </div>
                      <span className="product-category">
                        {product.category}
                      </span>

                      <p style={{ color: "#6c757d", margin: "0.5rem 0" }}>
                        {product.description?.substring(0, 100)}...
                      </p>

                      <a
                        href={`/products/${product._id}`}
                        className="btn btn-primary"
                      >
                        View Details
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Latest Products */}
          {allProducts && allProducts.length > 0 && (
            <section>
              <h2 className="section-title">Latest Products</h2>

              <div className="product-grid">
                {allProducts.map((product) => (
                  <div className="product-card" key={product._id}>
                    {product.featured && (
                      <span className="featured-badge">Featured</span>
                    )}

                    {product.images && product.images.length > 0 ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="product-image"
                      />
                    ) : (
                      <div
                        className="product-image"
                        style={{
                          background: "#f8f9fa",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#6c757d"
                        }}
                      >
                        No Image Available
                      </div>
                    )}

                    <div className="product-info">
                      <h3 className="product-title">{product.name}</h3>
                      <div className="product-price">
                        ${product.price?.toFixed(2)}
                      </div>
                      <span className="product-category">
                        {product.category}
                      </span>

                      <p style={{ color: "#6c757d", margin: "0.5rem 0" }}>
                        {product.description?.substring(0, 100)}...
                      </p>

                      <a
                        href={`/products/${product._id}`}
                        className="btn btn-primary"
                      >
                        View Details
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ textAlign: "center", marginTop: "2rem" }}>
                <a href="/products" className="btn btn-primary">
                  View All Products
                </a>
              </div>
            </section>
          )}

          {/* No Products Available */}
          {(!featuredProducts || featuredProducts.length === 0) &&
            (!allProducts || allProducts.length === 0) && (
              <div
                className="card"
                style={{
                  textAlign: "center",
                  margin: "4rem auto",
                  maxWidth: "500px",
                }}
              >
                <h2>Welcome to StatueStore</h2>
                <p style={{ color: "#6c757d", margin: "1rem 0" }}>
                  No products have been added yet. Please check back later or
                  contact the administrator.
                </p>

                {user && user.isAdmin && (
                  <a
                    href="/admin/products/add"
                    className="btn btn-success"
                  >
                    Add Your First Product
                  </a>
                )}
              </div>
            )}
        </div>
      </main>

      <footer
        style={{
          background: "#2c3e50",
          color: "white",
          textAlign: "center",
          padding: "2rem 0",
          marginTop: "4rem",
        }}
      >
        <div className="container">
          <p>© 2024 StatueStore. All rights reserved.</p>
          <p>
            Premium statues and sculptures for collectors and
            enthusiasts.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
