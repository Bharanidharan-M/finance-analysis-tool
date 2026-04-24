import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginModal({ onClose }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotType, setForgotType] = useState(""); // 'password' or 'username'
  const [email, setEmail] = useState("");
  const [forgotMsg, setForgotMsg] = useState("");

  const handleLogin = async () => {
    if (!form.username || !form.password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:8000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Login failed");
      }

      const data = await res.json();
      localStorage.setItem("access_token", data.access_token);
      // Store username and email from backend response for profile icon
      if (data.username) localStorage.setItem("username", data.username);
      if (data.email) localStorage.setItem("email", data.email);
      window.dispatchEvent(new Event("authUpdated"));
      onClose();
      navigate("/success", {
        state: {
          message: "Successfully Logged In!",
          redirectTo: "/upload",
          redirectAfter: 3000
        }
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = (type) => {
    setForgotType(type);
    setShowForgot(true);
    setForgotMsg("");
    setEmail("");
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    setForgotMsg(
      `An email to reset your ${forgotType === 'password' ? 'password' : 'username'} has been sent successfully.`
    );
  };

  return (
    <div className="auth-modal">
      <button className="close-btn" onClick={onClose}>×</button>
      <div className="modal-header">
        <h2>Welcome Back</h2>
        <p>Sign in to continue</p>
      </div>
      <div className="modal-body">
        {showForgot ? (
          <form onSubmit={handleForgotSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button className="auth-btn" type="submit">Submit</button>
            {forgotMsg && <div className="success-message">{forgotMsg}</div>}
            <button type="button" className="link-btn" onClick={() => setShowForgot(false)} style={{marginTop:8}}>Back to Login</button>
          </form>
        ) : (
          <>
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                placeholder="Enter your username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            {error && <div className="error-message">{error}</div>}
            <button 
              className="auth-btn" 
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
            <div style={{marginTop:12, display:'flex', justifyContent:'space-between'}}>
              <button type="button" className="link-btn" onClick={() => handleForgot('password')}>Forgot Password?</button>
              <button type="button" className="link-btn" onClick={() => handleForgot('username')}>Forgot Username?</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

