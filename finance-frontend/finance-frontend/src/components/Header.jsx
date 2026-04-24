import { useState, useEffect } from "react";

export default function Header({ onLogin, onRegister, onLogout }) {
  const [username, setUsername] = useState(localStorage.getItem("username"));
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(localStorage.getItem("access_token")));
  const [showDropdown, setShowDropdown] = useState(false);

  // Get first letter for profile icon
  const firstLetter = username ? username[0].toUpperCase() : "";

  useEffect(() => {
    const updateAuth = () => {
      setUsername(localStorage.getItem("username"));
      setIsLoggedIn(Boolean(localStorage.getItem("access_token")));
    };

    window.addEventListener("authUpdated", updateAuth);
    return () => window.removeEventListener("authUpdated", updateAuth);
  }, []);

  return (
    <div className="header">
      <div className="header-title">Finance Analysis Tool</div>
      <div className="header-actions">
        {isLoggedIn && username ? (
          <div style={{ position: "relative" }}>
            <div
              className="profile-icon"
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "#fff",
                color: "#1a2956",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 18,
                cursor: "pointer",
                userSelect: "none",
                border: "2px solid #1a2956",
                boxShadow: "0 2px 8px rgba(26,41,86,0.08)"
              }}
              onClick={() => setShowDropdown((v) => !v)}
              title={username}
            >
              {firstLetter}
            </div>
            {showDropdown && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: 40,
                  background: "#fff",
                  border: "1px solid #ccc",
                  borderRadius: 6,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  zIndex: 10,
                  minWidth: 100,
                  padding: 8
                }}
              >
                <button
                  style={{
                    background: "none",
                    border: "none",
                    color: "#1a2956",
                    fontWeight: 600,
                    cursor: "pointer",
                    width: "100%",
                    textAlign: "left"
                  }}
                  onClick={() => {
                    setShowDropdown(false);
                    onLogout && onLogout();
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          // Hide Login/Register on admin pages
          ["/admin", "/admin/dashboard"].includes(window.location.pathname) ? null : (
            <>
              <button onClick={onLogin}>Login</button>
              <button onClick={onRegister}>Register</button>
            </>
          )
        )}
      </div>
    </div>
  );
}

