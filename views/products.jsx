import React from "react";

const Products = ({ user, products = [], categories = [], materials = [], filters = {} }) => {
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
                <a href="/auth/logout" className="btn btn-primary">Logout</a>
              </>
            ) : (
              <a href="/login" className="btn btn-primary">Login</a>
            )}
          </div>
        </nav>
      </header>

      <main>
        {/* Flash messages placeholder */}
        {/* You can implement flash messages using a component */}
        {/* <FlashMessages /> */}

        <div className="container">
          <h1 className="section-title">Our Products</h1>

          {/* Filters */}
          <div className="card" style={{ marginBottom: "2rem" }}>
            <h3>Filter Products</h3>

            <form method="GET" action="/products">
              <div className="form-row">

                {/* Category */}
                <div className="form-group">
                  <label htmlFor="category">Category</label>
                  <select id="category" name="category" className="form-control">
                    <option value="all">All Categories</option>
                    {categories.map((cat) => (
                      <option
                        key={cat}
                        value={cat}
                        selected={filters.category === cat}
                      >
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Material */}
                <div className="form-group">
                  <label htmlFor="material">Material</label>
                  <select id="material" name="material" className="form-control">
                    <option value="all">All Materials</option>
                    {materials.map((mat) => (
                      <option
                        key={mat}
                        value={mat}
                        selected={filters.material === mat}
                      >
                        {mat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sort */}
                <div className="form-group">
                  <label htmlFor="sort">Sort By</label>
                  <select id="sort" name="sort" className="form-control">
                    <option
                      value="newest"
                      selected={filters.sort === "newest"}
                    >
                      Newest First
                    </option>
                    <option
                      value="price-low"
                      selected={filters.sort === "price-low"}
                    >
                      Price: Low to High
                    </option>
                    <option
                      value="price-high"
                      selected={filters.sort === "price-high"}
                    >
                      Price: High to Low
                    </option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-primary">
                Apply Filters
              </button>
            </form>
          </div>

          {/* Products Grid */}
          {products.length > 0 ? (
            <div className="product-grid">
              {products.map((product) => (
                <div key={product._id} className="product-card">
                  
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
                    <span className="product-category">{product.category}</span>
                    <p style={{ color: "#6c757d", margin: ".5rem 0" }}>
                      {product.description.substring(0, 100)}...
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
          ) : (
            <div
              className="card"
              style={{
                textAlign: "center",
                margin: "4rem auto",
                maxWidth: "500px",
              }}
            >
              <h2>No Products Found</h2>
              <p style={{ color: "#6c757d", margin: "1rem 0" }}>
                No products match your current filters.  
                Please try different filter options.
              </p>
              <a href="/products" className="btn btn-primary">
                Show All Products
              </a>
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
        </div>
      </footer>
    </div>
  );
};

export default Products;
