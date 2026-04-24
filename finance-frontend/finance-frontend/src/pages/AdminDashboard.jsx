import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [pendingUsers, setPendingUsers] = useState([]);
  const [approvedUsers, setApprovedUsers] = useState([]);
  const [rejectedUsers, setRejectedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("pending");
  const [showLogin, setShowLogin] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");

  const adminToken = localStorage.getItem("admin_token");
  const userRole = localStorage.getItem("role");

  useEffect(() => {
    // Check if user is logged in as admin/analyst/manager
    const token = localStorage.getItem("access_token");
    const role = localStorage.getItem("role");
    
    if (!token || !["admin", "analyst", "manager"].includes(role)) {
      setShowLogin(true);
      setLoading(false);
      return;
    }
    
    fetchUsers();
  }, []);

  const handleLogin = async () => {
    if (!loginForm.username || !loginForm.password) {
      setLoginError("Please enter username and password");
      return;
    }

    setLoginError("");
    
    try {
      const res = await fetch("http://localhost:8000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm),
      });

      const data = await res.json();

      if (!res.ok) {
        setLoginError(data.detail || "Login failed");
        return;
      }

      if (!["admin", "analyst", "manager"].includes(data.role)) {
        setLoginError("Access denied. Only admin, analyst, or manager can access.");
        return;
      }

      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("username", data.username);
      localStorage.setItem("role", data.role);
      localStorage.setItem("email", data.email);
      
      setShowLogin(false);
      fetchUsers();
    } catch (e) {
      setLoginError("Connection error. Please try again.");
    }
  };

  const fetchUsers = async () => {
    const token = localStorage.getItem("access_token");
    try {
      const res = await fetch("http://localhost:8000/admin/pending_users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const allUsers = Array.isArray(data) ? data : [];
        const pending = allUsers.filter(u => u.status === "pending");
        const approved = allUsers.filter(u => u.status === "approved");
        const rejected = allUsers.filter(u => u.status === "rejected");
        setPendingUsers(pending);
        setApprovedUsers(approved);
        setRejectedUsers(rejected);
      }
    } catch (e) {
      console.error("Failed to fetch users", e);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId, role) => {
    const token = localStorage.getItem("access_token");
    try {
      const res = await fetch(`http://localhost:8000/admin/approve?user_id=${userId}&role=${role}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchUsers();
        alert("User approved successfully!");
      } else {
        const error = await res.json();
        alert(`Approval failed: ${error.detail || 'Unknown error'}`);
      }
    } catch (e) {
      console.error("Approval failed", e);
      alert("Approval failed: Network error");
    }
  };

  const handleReject = async (userId) => {
    const token = localStorage.getItem("access_token");
    try {
      const res = await fetch(`http://localhost:8000/admin/reject?user_id=${userId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchUsers();
        alert("User rejected successfully!");
      } else {
        const error = await res.json();
        alert(`Rejection failed: ${error.detail || 'Unknown error'}`);
      }
    } catch (e) {
      console.error("Rejection failed", e);
      alert("Rejection failed: Network error");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    window.location.href = "/";
  };

  const renderUserCard = (user, showActions = false) => (
    <div key={user.id} style={{
      background: "white",
      borderRadius: "12px",
      padding: "20px",
      marginBottom: "12px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: "12px"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", flex: 1, minWidth: "200px" }}>
        <div style={{
          width: "45px",
          height: "45px",
          borderRadius: "50%",
          background: "linear-gradient(135deg, #1f3c88 0%, #2d5a9e 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontSize: "18px",
          fontWeight: "600"
        }}>
          {user.username.charAt(0).toUpperCase()}
        </div>
        <div>
          <div style={{ fontWeight: "600", color: "#1f3c88", fontSize: "16px" }}>
            {user.username}
          </div>
          <div style={{ color: "#64748b", fontSize: "14px" }}>
            {user.email}
          </div>
        </div>
      </div>

      {showActions && (
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <select
            id={`role-${user.id}`}
            defaultValue={user.role || "viewer"}
            style={{
              padding: "8px 12px",
              borderRadius: "8px",
              border: "1px solid #d1d5db",
              fontSize: "14px",
              background: "white",
              cursor: "pointer"
            }}
          >
            <option value="viewer">Viewer</option>
            <option value="analyst">Analyst</option>
            <option value="admin">Admin</option>
          </select>
          <button
            onClick={() => handleApprove(user.id, document.getElementById(`role-${user.id}`).value)}
            style={{
              padding: "10px 20px",
              background: "#10b981",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "background 0.2s"
            }}
            onMouseOver={(e) => e.target.style.background = "#059669"}
            onMouseOut={(e) => e.target.style.background = "#10b981"}
          >
            Approve
          </button>
          <button
            onClick={() => handleReject(user.id)}
            style={{
              padding: "10px 20px",
              background: "#ef4444",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "background 0.2s"
            }}
            onMouseOver={(e) => e.target.style.background = "#dc2626"}
            onMouseOut={(e) => e.target.style.background = "#ef4444"}
          >
            Reject
          </button>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f8fafc"
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "40px", marginBottom: "16px" }}>⏳</div>
          <div style={{ color: "#64748b" }}>Loading...</div>
        </div>
      </div>
    );
  }

  // Show login form if not authenticated
  if (showLogin) {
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

          {loginError && (
            <div style={{
              background: "#fee2e2",
              color: "#dc2626",
              padding: "12px 16px",
              borderRadius: "8px",
              marginBottom: "20px",
              fontSize: "14px",
              border: "1px solid #fecaca"
            }}>
              {loginError}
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
              value={loginForm.username}
              onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
              placeholder="Enter username"
              style={{
                width: "100%",
                padding: "14px 16px",
                borderRadius: "10px",
                border: "1px solid #d1d5db",
                fontSize: "15px",
                outline: "none",
                boxSizing: "border-box"
              }}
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
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              placeholder="Enter password"
              style={{
                width: "100%",
                padding: "14px 16px",
                borderRadius: "10px",
                border: "1px solid #d1d5db",
                fontSize: "15px",
                outline: "none",
                boxSizing: "border-box"
              }}
            />
          </div>

          <button
            onClick={handleLogin}
            style={{
              width: "100%",
              padding: "16px",
              background: "linear-gradient(135deg, #1f3c88 0%, #2d5a9e 100%)",
              color: "white",
              border: "none",
              borderRadius: "10px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            Sign In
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

  const currentUsers = activeTab === "pending" ? pendingUsers : 
                       activeTab === "approved" ? approvedUsers : rejectedUsers;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f8fafc"
    }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #1f3c88 0%, #2d5a9e 100%)",
        padding: "20px 30px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 4px 20px rgba(0,0,0,0.15)"
      }}>
        <div>
          <h1 style={{ color: "white", fontSize: "24px", margin: 0, fontWeight: "700" }}>
            Admin Dashboard
          </h1>
          <p style={{ color: "rgba(255,255,255,0.8)", margin: "4px 0 0", fontSize: "14px" }}>
            Manage user registrations
          </p>
        </div>
        <button
          onClick={handleLogout}
          style={{
            padding: "10px 20px",
            background: "rgba(255,255,255,0.2)",
            color: "white",
            border: "1px solid rgba(255,255,255,0.3)",
            borderRadius: "8px",
            fontSize: "14px",
            cursor: "pointer",
            transition: "background 0.2s"
          }}
        >
          Logout
        </button>
      </div>

      {/* Stats */}
      <div style={{
        display: "flex",
        gap: "20px",
        padding: "30px",
        justifyContent: "center",
        flexWrap: "wrap"
      }}>
        <div style={{
          background: "white",
          padding: "20px 30px",
          borderRadius: "12px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
          textAlign: "center",
          minWidth: "150px"
        }}>
          <div style={{ fontSize: "32px", fontWeight: "700", color: "#f59e0b" }}>
            {pendingUsers.length}
          </div>
          <div style={{ color: "#64748b", fontSize: "14px" }}>Pending</div>
        </div>
        <div style={{
          background: "white",
          padding: "20px 30px",
          borderRadius: "12px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
          textAlign: "center",
          minWidth: "150px"
        }}>
          <div style={{ fontSize: "32px", fontWeight: "700", color: "#10b981" }}>
            {approvedUsers.length}
          </div>
          <div style={{ color: "#64748b", fontSize: "14px" }}>Approved</div>
        </div>
        <div style={{
          background: "white",
          padding: "20px 30px",
          borderRadius: "12px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
          textAlign: "center",
          minWidth: "150px"
        }}>
          <div style={{ fontSize: "32px", fontWeight: "700", color: "#ef4444" }}>
            {rejectedUsers.length}
          </div>
          <div style={{ color: "#64748b", fontSize: "14px" }}>Rejected</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: "flex",
        justifyContent: "center",
        gap: "10px",
        padding: "0 30px 20px"
      }}>
        {["pending", "approved", "rejected"].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: "12px 24px",
              background: activeTab === tab ? "#1f3c88" : "white",
              color: activeTab === tab ? "white" : "#64748b",
              border: `1px solid ${activeTab === tab ? "#1f3c88" : "#e2e8f0"}`,
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
              textTransform: "capitalize",
              transition: "all 0.2s"
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* User List */}
      <div style={{ padding: "0 30px 40px", maxWidth: "900px", margin: "0 auto" }}>
        {currentUsers.length === 0 ? (
          <div style={{
            background: "white",
            padding: "60px",
            borderRadius: "12px",
            textAlign: "center",
            boxShadow: "0 2px 10px rgba(0,0,0,0.08)"
          }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>
              {activeTab === "pending" ? "📋" : activeTab === "approved" ? "✅" : "❌"}
            </div>
            <div style={{ color: "#64748b", fontSize: "16px" }}>
              No {activeTab} users found
            </div>
          </div>
        ) : (
          currentUsers.map(user => renderUserCard(user, activeTab === "pending"))
        )}
      </div>
    </div>
  );
}