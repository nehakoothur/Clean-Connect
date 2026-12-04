import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    pincode: "",
    password: "",
    confirmPassword: "",
    role: "people",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  // send each account type to its own page (these must match the routes in App.jsx)
  function getDashboardPath(role) {
    if (role === "admin") return "/admin/home";
    if (role === "staff") return "/staff/home"; // add this route in App.jsx when the staff page is built
    return "/user/home";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      await signup(form);
      navigate(getDashboardPath(form.role));
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Create your account</h1>

        {error && <div className="error">{error}</div>}

        <label>Name</label>
        <input value={form.name} onChange={update("name")} required />

        <label>Phone number</label>
        <input value={form.phone} onChange={update("phone")} required />

        <label>Email ID</label>
        <input type="email" value={form.email} onChange={update("email")} required />

        <label>Address</label>
        <input value={form.address} onChange={update("address")} />

        <label>Pincode</label>
        <input value={form.pincode} onChange={update("pincode")} />

        <label>Account Type</label>
        <select value={form.role} onChange={update("role")}>
          <option value="people">People</option>
          <option value="staff">Staff / Worker</option>
          <option value="admin">Admin</option>
        </select>

        <label>Password</label>
        <input type="password" value={form.password} onChange={update("password")} required />

        <label>Confirm Password</label>
        <input
          type="password"
          value={form.confirmPassword}
          onChange={update("confirmPassword")}
          required
        />

        <button type="submit" disabled={submitting}>
          {submitting ? "Creating account..." : "Create Account"}
        </button>

        <div className="auth-links">
          <span>
            Already have an account? <Link to="/login">Login</Link>
          </span>
        </div>
      </form>
    </div>
  );
}