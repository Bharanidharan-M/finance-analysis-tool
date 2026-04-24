import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function SuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const message = location.state?.message || "Operation completed successfully!";
  const username = location.state?.username;
  const redirectTo = location.state?.redirectTo || "/";
  const redirectAfter = location.state?.redirectAfter || 3000;
  const [status, setStatus] = useState(username ? "pending" : null);

  useEffect(() => {
    if (!username) {
      // No username provided, use default redirect
      const timer = setTimeout(() => {
        navigate(redirectTo);
      }, redirectAfter);
      return () => clearTimeout(timer);
    }

    const pendingUsername = sessionStorage.getItem("pendingUsername");
    const pendingPassword = sessionStorage.getItem("pendingPassword");

    const attemptAutoLogin = async () => {
      if (!pendingUsername || !pendingPassword) return false;
      if (pendingUsername !== username) return false;

      try {
        const loginRes = await fetch("http://localhost:8000/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password: pendingPassword }),
        });

        if (!loginRes.ok) return false;

        const loginData = await loginRes.json();
        localStorage.setItem("access_token", loginData.access_token);
        if (loginData.username) localStorage.setItem("username", loginData.username);
        if (loginData.email) localStorage.setItem("email", loginData.email);
        sessionStorage.removeItem("pendingUsername");
        sessionStorage.removeItem("pendingPassword");
        return true;
      } catch (error) {
        console.error("Auto-login failed", error);
        return false;
      }
    };

    const checkStatus = async () => {
      try {
        const res = await fetch(`http://localhost:8000/auth/check_status?username=${encodeURIComponent(username)}`);
        if (res.ok) {
          const data = await res.json();
          setStatus(data.status);

          if (data.status === "approved") {
            const loggedIn = await attemptAutoLogin();
            if (loggedIn) {
              window.dispatchEvent(new Event("authUpdated"));
            }
            navigate(loggedIn ? "/upload" : "/login", { replace: true });
          }
        }
      } catch (e) {
        console.error("Status check failed", e);
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 3000);

    return () => clearInterval(interval);
  }, [username, navigate, redirectTo, redirectAfter]);

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #1f3c88 0%, #2d5a9e 50%, #1f3c88 100%)",
      color: "white",
      textAlign: "center",
      padding: "20px"
    }}>
      <div style={{
        background: "white",
        color: "#1f3c88",
        padding: "50px",
        borderRadius: "20px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        maxWidth: "450px",
        width: "100%"
      }}>
        <div style={{
          fontSize: "80px",
          marginBottom: "20px"
        }}>
          {status === "approved" || status === null ? "✓" : status === "rejected" ? "✕" : "⏳"}
        </div>
        <h1 style={{
          fontSize: "28px",
          marginBottom: "15px",
          fontWeight: "700"
        }}>
          {message}
        </h1>
        {username && status !== "approved" && status !== "rejected" && (
          <>
            <p style={{
              color: "#64748b",
              fontSize: "16px",
              fontWeight: "600"
            }}>
              Status: {status.charAt(0).toUpperCase() + status.slice(1)}
            </p>
            <p style={{
              color: "#64748b",
              fontSize: "16px"
            }}>
              Waiting for admin approval...
            </p>
          </>
        )}
        {!username && (
          <p style={{
            color: "#94a3b8",
            fontSize: "14px",
            marginTop: "10px"
          }}>
            Redirecting you now...
          </p>
        )}
        {status === "pending" && username && (
          <p style={{
            color: "#94a3b8",
            fontSize: "14px",
            marginTop: "10px"
          }}>
            This page will automatically redirect when your request is approved
          </p>
        )}

        {status === "rejected" && (
          <div style={{ marginTop: "20px" }}>
            <p style={{
              color: "#475569",
              fontSize: "15px",
              marginBottom: "20px"
            }}>
              Your registration request was rejected by the admin.
            </p>
            <button
              onClick={() => navigate("/")}
              style={{
                padding: "12px 28px",
                background: "linear-gradient(135deg, #1f3c88 0%, #2d5a9e 100%)",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontSize: "15px",
                fontWeight: "600",
                cursor: "pointer"
              }}
            >
              Return to Home
            </button>
          </div>
        )}
      </div>
    </div>
  );
}