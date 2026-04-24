import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function RegisterModal({ onClose }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirm_password: "",
    role: "viewer",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Password strength validation
  const getPasswordStrength = () => {
    const pwd = form.password;
    const checks = {
      length: pwd.length >= 8,
      uppercase: /[A-Z]/.test(pwd),
      lowercase: /[a-z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(pwd),
    };
    const passed = Object.values(checks).filter(Boolean).length;
    return { checks, passed };
  };

  const { checks, passed } = getPasswordStrength();

  const handleRegister = async () => {
    if (!form.username || !form.email || !form.password || !form.confirm_password) {
      setError("Please fill in all fields");
      return;
    }

    if (form.password !== form.confirm_password) {
      setError("Passwords do not match");
      return;
    }

    // Validate password strength
    if (passed < 4) {
      setError("Password is too weak. Use at least 8 characters with uppercase, lowercase, and a number.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:8000/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      sessionStorage.setItem("pendingUsername", form.username);
      sessionStorage.setItem("pendingPassword", form.password);
      onClose();
      navigate("/success", {
        state: {
          message: data.message || "Registration request sent to admin for approval!",
          username: form.username,
          redirectTo: "/",
          redirectAfter: 5000
        }
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-modal">
      <button className="close-btn" onClick={onClose}>×</button>
      <div className="modal-header">
        <h2>Create Account</h2>
        <p>Join us today</p>
      </div>
      
      <div className="modal-body">
        <div className="form-group">
          <label>Username</label>
          <input
            type="text"
            placeholder="Choose a username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Create a password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          {/* Password strength indicator */}
          {form.password && (
            <div className="password-strength">
              <div className="strength-bar">
                <div 
                  className={`strength-fill strength-${passed}`}
                  style={{ width: `${(passed / 5) * 100}%` }}
                ></div>
              </div>
              <ul className="strength-requirements">
                <li className={checks.length ? "met" : ""}>At least 8 characters</li>
                <li className={checks.uppercase ? "met" : ""}>One uppercase letter (A-Z)</li>
                <li className={checks.lowercase ? "met" : ""}>One lowercase letter (a-z)</li>
                <li className={checks.number ? "met" : ""}>One number (0-9)</li>
                <li className={checks.special ? "met" : ""}>One special character (!@#$%^&*)</li>
              </ul>
            </div>
          )}
        </div>

        <div className="form-group">
          <label>Confirm Password</label>
          <input
            type="password"
            placeholder="Confirm your password"
            value={form.confirm_password}
            onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        <button 
          className="auth-btn" 
          onClick={handleRegister}
          disabled={loading}
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </div>
    </div>
  );
}

