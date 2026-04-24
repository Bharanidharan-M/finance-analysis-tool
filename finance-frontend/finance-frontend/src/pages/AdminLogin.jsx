import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!form.username || !form.password) {
      setError("Please enter username and password");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:8000/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || "Login failed");
        return;
      }

      localStorage.setItem("admin_token", data.access_token);
      localStorage.setItem("admin_username", data.username);
      navigate("/admin/dashboard");
    } catch (e) {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
      padding: "20px"
    }}>
      <div style={{
        background: "white",
        padding: "50px",
        borderRadius: "16px",
        boxShadow: "0 25px 80px rgba(0,0,0,0.4)",
        width: "100%",
        maxWidth: "420px"
      }}>
        <div style={{ textAlign: "center", marginBottom: "35px" }}>
          <div style={{
            width: "70px",
            height: "70px",
            background: "linear-gradient(135deg, #1f3c88 0%, #2d5a9e 100%)",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
            fontSize: "32px",
            color: "white"
          }}>
            ⚙️
          </div>
          <h1 style={{
            fontSize: "28px",
            color: "#1f3c88",
            marginBottom: "8px",
            fontWeight: "700"
          }}>
            Admin Portal
          </h1>
          <p style={{ color: "#64748b", fontSize: "15px" }}>
            Sign in to manage user approvals
          </p>
        </div>

        {error && (
          <div style={{
            background: "#fee2e2",
            color: "#dc2626",
            padding: "12px 16px",
            borderRadius: "8px",
            marginBottom: "20px",
            fontSize: "14px",
            border: "1px solid #fecaca"
          }}>
            {error}
          </div>
        )}

        <div style={{ marginBottom: "20px" }}>
          <label style={{
            display: "block",
            marginBottom: "8px",
            color: "#374151",
            fontSize: "14px",
            fontWeight: "500"
          }}>
            Username
          </label>
          <input
            type="text"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            placeholder="Enter admin username"
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: "10px",
              border: "1px solid #d1d5db",
              fontSize: "15px",
              outline: "none",
              boxSizing: "border-box",
              transition: "border-color 0.2s"
            }}
            onFocus={(e) => e.target.style.borderColor = "#1f3c88"}
            onBlur={(e) => e.target.style.borderColor = "#d1d5db"}
          />
        </div>

        <div style={{ marginBottom: "28px" }}>
          <label style={{
            display: "block",
            marginBottom: "8px",
            color: "#374151",
            fontSize: "14px",
            fontWeight: "500"
          }}>
            Password
          </label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Enter admin password"
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: "10px",
              border: "1px solid #d1d5db",
              fontSize: "15px",
              outline: "none",
              boxSizing: "border-box",
              transition: "border-color 0.2s"
            }}
            onFocus={(e) => e.target.style.borderColor = "#1f3c88"}
            onBlur={(e) => e.target.style.borderColor = "#d1d5db"}
          />
        </div>

        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            width: "100%",
            padding: "16px",
            background: loading ? "#9ca3af" : "linear-gradient(135deg, #1f3c88 0%, #2d5a9e 100%)",
            color: "white",
            border: "none",
            borderRadius: "10px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: loading ? "not-allowed" : "pointer",
            transition: "transform 0.2s, box-shadow 0.2s"
          }}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <div style={{
          marginTop: "25px",
          textAlign: "center"
        }}>
          <a
            href="/"
            style={{
              color: "#1f3c88",
              textDecoration: "none",
              fontSize: "14px"
            }}
          >
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
}