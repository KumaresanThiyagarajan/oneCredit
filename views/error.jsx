import React from "react";
import "./style.css"; // adjust path based on your project

function ErrorPage({ error, message }) {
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
          </ul>
        </nav>
      </header>

      <main>
        <div className="container">
          <div
            className="card"
            style={{ textAlign: "center", margin: "4rem auto", maxWidth: "500px" }}
          >
            <h1 style={{ color: "#e74c3c", marginBottom: "1rem" }}>
              {error && error.status ? `${error.status} Error` : "Error"}
            </h1>

            <p style={{ fontSize: "1.2rem", marginBottom: "2rem" }}>
              {message || "Something went wrong!"}
            </p>

            <a href="/" className="btn btn-primary">
              Go Home
            </a>
          </div>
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
}

export default ErrorPage;
