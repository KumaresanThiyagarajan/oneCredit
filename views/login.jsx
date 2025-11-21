import React, { useEffect, useState } from "react";
import "./style.css"; // adjust path

function Login() {
  const [oauthConfigured, setOauthConfigured] = useState(null);

  useEffect(() => {
    // Check if Google OAuth endpoint is working
    fetch("/auth/google")
      .then((res) => {
        if (res.ok) {
          setOauthConfigured(true);
        } else {
          setOauthConfigured(false);
        }
      })
      .catch(() => setOauthConfigured(false));
  }, []);

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">Welcome to StatueStore</h1>

        <p style={{ marginBottom: "2rem", color: "#7f8c8d" }}>
          Sign in to browse our premium collection of statues and sculptures
        </p>

        {/* GOOGLE LOGIN BUTTON */}
        {oauthConfigured === true && (
          <div id="google-auth-section">
            <a href="/auth/google" className="btn btn-google">
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
                  fill="#4285F4"
                />
                <path
                  d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
                  fill="#34A853"
                />
                <path
                  d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
                  fill="#FBBC05"
                />
                <path
                  d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
                  fill="#EA4335"
                />
              </svg>
              Continue with Google
            </a>
          </div>
        )}

        {/* OAUTH NOT CONFIGURED BLOCK */}
        {oauthConfigured === false && (
          <div
            id="oauth-not-configured"
            style={{
              background: "#fff3cd",
              border: "1px solid #ffeaa7",
              padding: "1rem",
              borderRadius: "5px",
              marginTop: "1rem",
              color: "#856404",
            }}
          >
            <h3>🔧 Setup Required</h3>
            <p><strong>Google OAuth is not configured yet.</strong></p>

            <p>To enable login functionality, please:</p>

            <ol style={{ textAlign: "left", margin: "1rem 0" }}>
              <li>
                Go to{" "}
                <a
                  href="https://console.cloud.google.com/"
                  target="_blank"
                  style={{ color: "#007bff" }}
                >
                  Google Cloud Console
                </a>
              </li>
              <li>Create OAuth 2.0 credentials</li>
              <li>
                Set redirect URI:{" "}
                <code
                  style={{
                    background: "#f8f9fa",
                    padding: "2px 4px",
                    borderRadius: "3px",
                  }}
                >
                  http://localhost:3000/auth/google/callback
                </code>
              </li>
              <li>Update the .env file with your credentials</li>
            </ol>

            <p>For now, you can use the demo login to test the admin features:</p>

            <div style={{ marginTop: "1rem" }}>
              <a href="/auth/demo-login" className="btn btn-success">
                Demo Admin Login
              </a>
              <a href="/" className="btn btn-primary" style={{ marginLeft: "0.5rem" }}>
                Continue as Guest
              </a>
            </div>
          </div>
        )}

        {/* FOOTER INFO */}
        <div
          style={{
            marginTop: "2rem",
            paddingTop: "2rem",
            borderTop: "1px solid #e9ecef",
            color: "#7f8c8d",
            fontSize: "0.9rem",
          }}
        >
          <p>
            <strong>Admin Access:</strong> Sign in with the admin email to
            access the admin dashboard and manage products.
          </p>
          <p style={{ marginTop: "0.5rem" }}>
            <strong>Regular Users:</strong> Browse and view our beautiful
            statue collection.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
