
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
    adminCode: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  function update(field) {
    return (e) =>
      setForm((f) => ({
        ...f,
        [field]: e.target.value,
      }));
  }

  function getDashboardPath(role) {
    if (role === "admin") return "/admin/home";
    if (role === "staff") return "/staff/dashboard";
    return "/user/home";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // Name validation
    if (form.name.trim().length < 2) {
      setError("Please enter a valid name");
      return;
    }

    // Indian mobile number validation
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      setError("Enter a valid 10-digit Indian mobile number");
      return;
    }

    // Email format validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address");
      return;
    }

    // Pincode validation
    if (!/^\d{6}$/.test(form.pincode)) {
      setError("Enter a valid 6-digit pincode");
      return;
    }

    // Password validation
    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters");
      return;
    }

    // Confirm password
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // Admin code validation
    if (form.role === "admin" && !form.adminCode.trim()) {
      setError("Please enter the admin code");
      return;
    }

    setSubmitting(true);

    try {
      await signup({
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        pincode: form.pincode.trim(),
      });

      navigate(getDashboardPath(form.role));
    } catch (err) {
      setError(
        err.response?.data?.message || "Signup failed. Please try again."
      );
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
        <input
          type="text"
          value={form.name}
          onChange={update("name")}
          placeholder="Enter your name"
          required
        />

        <label>Phone number</label>
        <input
          type="tel"
          value={form.phone}
          onChange={update("phone")}
          maxLength={10}
          placeholder="10-digit mobile number"
          required
        />

        <label>Email ID</label>
        <input
          type="email"
          value={form.email}
          onChange={update("email")}
          placeholder="Enter your email"
          required
        />

        <label>Address</label>
        <input
          type="text"
          value={form.address}
          onChange={update("address")}
          placeholder="Enter your address"
        />

        <label>Pincode</label>
        <input
          type="text"
          value={form.pincode}
          onChange={update("pincode")}
          maxLength={6}
          placeholder="6-digit pincode"
          required
        />

        <label>Account Type</label>
        <select
          value={form.role}
          onChange={update("role")}
        >
          <option value="people">People</option>
          <option value="staff">Staff / Worker</option>
          <option value="admin">Admin</option>
        </select>

        {form.role === "admin" && (
          <>
            <label>Admin code</label>
            <input
              type="password"
              value={form.adminCode}
              onChange={update("adminCode")}
              placeholder="Enter the admin code"
              required
            />
          </>
        )}

        <label>Password</label>
        <input
          type="password"
          value={form.password}
          onChange={update("password")}
          placeholder="Minimum 8 characters"
          minLength={8}
          required
        />

        <label>Confirm Password</label>
        <input
          type="password"
          value={form.confirmPassword}
          onChange={update("confirmPassword")}
          placeholder="Confirm your password"
          required
        />

        <button type="submit" disabled={submitting}>
          {submitting ? "Creating account..." : "Create Account"}
        </button>

        <div className="auth-links">
          <span>
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </span>
        </div>
      </form>
    </div>
  );
}
