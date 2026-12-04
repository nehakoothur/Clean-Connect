
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!emailOrPhone.trim() || !password) {
      setError("Please enter your email/phone and password");
      return;
    }

    setSubmitting(true);

    try {
      const identifier = emailOrPhone.trim();

      const user = await login(
        identifier.includes("@") ? identifier.toLowerCase() : identifier,
        password,
        adminCode
      );

      if (user.role === "admin") {
        navigate("/admin/home", { replace: true });
      } else if (user.role === "staff") {
        navigate("/staff/dashboard", { replace: true });
      } else if (user.role === "people") {
        navigate("/user/home", { replace: true });
      } else {
        setError("Invalid account role. Please contact the administrator.");
      }
    } catch (err) {
      if (!err.response) {
        setError("Cannot reach the server. Please try again later.");
      } else {
        setError(
          err.response.data?.message || "Invalid login details."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>CleanConnect</h1>
        <p className="subtitle">Log in to your account</p>

        {error && <div className="error">{error}</div>}

        <label htmlFor="emailOrPhone">
          Phone number / Email
        </label>

        <input
          id="emailOrPhone"
          type="text"
          value={emailOrPhone}
          onChange={(e) => setEmailOrPhone(e.target.value)}
          placeholder="you@example.com or phone number"
          required
        />

        <label htmlFor="password">Password</label>

        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />

        <label htmlFor="adminCode">Admin Access Code</label>

        <input
          id="adminCode"
          type="password"
          value={adminCode}
          onChange={(e) => setAdminCode(e.target.value)}
          placeholder="Enter admin code (admins only)"
        />

        <button type="submit" disabled={submitting}>
          {submitting ? "Logging in..." : "Login"}
        </button>

        <div className="auth-links">
          <span>
            Don't have an account?{" "}
            <Link to="/signup">Sign Up</Link>
          </span>
        </div>
      </form>
    </div>
  );
}
