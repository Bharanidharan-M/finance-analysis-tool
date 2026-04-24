import { useEffect, useState } from "react";

export default function AdminUserApprovals() {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMsg, setActionMsg] = useState("");

  const fetchPending = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://localhost:8000/admin/pending_users");
      if (!res.ok) throw new Error("Failed to fetch pending users");
      const data = await res.json();
      setPendingUsers(data.users || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleAction = async (username, action) => {
    setActionMsg("");
    setError("");
    try {
      const res = await fetch(`http://localhost:8000/auth/${action}_user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email: "", role: "viewer" }) // You can prompt for email/role if needed
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Action failed");
      setActionMsg(data.message);
      fetchPending();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", background: "#fff", padding: 32, borderRadius: 12, boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
      <h2>Pending User Approvals</h2>
      {loading && <p>Loading...</p>}
      {error && <div style={{ color: "red" }}>{error}</div>}
      {actionMsg && <div style={{ color: "green" }}>{actionMsg}</div>}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {pendingUsers.length === 0 && !loading && <li>No pending users.</li>}
        {pendingUsers.map(u => (
          <li key={u.username} style={{ marginBottom: 18, borderBottom: "1px solid #eee", paddingBottom: 10 }}>
            <b>{u.username}</b> (status: {u.status})
            <div style={{ marginTop: 8 }}>
              <button onClick={() => handleAction(u.username, "approve")}>Approve</button>
              <button onClick={() => handleAction(u.username, "reject")}>Reject</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
