
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    address: user?.address || "",
    pincode: user?.pincode || "",
  });

  const [message, setMessage] = useState("");

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSave(e) {
    e.preventDefault();

    try {
      await updateProfile(formData);
      setEditing(false);
      setMessage("Profile updated successfully!");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to update profile"
      );
    }
  }

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  if (!user) {
    return <p>Please log in to view your profile.</p>;
  }

  return (
    <div className="user-home">
      <Navbar />

      <div className="page-container">
        <h1>My Profile 👤</h1>
        <p>View and manage your CleanConnect account details.</p>

        <div className="profile-card">
          <div className="profile-avatar">👤</div>

          <h2>{user.name}</h2>

          {message && <p>{message}</p>}

          {editing ? (
            <form onSubmit={handleSave} className="complaint-form">
              <label>Name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <label>Phone</label>
              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />

              <label>Email</label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />

              <label>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
              />

              <label>Pincode</label>
              <input
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
              />

              <button type="submit">Save Changes</button>

              <button
                type="button"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </form>
          ) : (
            <>
              <div className="profile-details">
                <p><strong>Name:</strong> {user.name}</p>
                <p><strong>Phone:</strong> {user.phone || "Not provided"}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Address:</strong> {user.address || "Not provided"}</p>
                <p><strong>Pincode:</strong> {user.pincode || "Not provided"}</p>
                <p><strong>Account Type:</strong> {user.role}</p>
              </div>

              <div className="profile-actions">
                <button onClick={() => setEditing(true)}>
                  Edit Profile
                </button>

                <button
                  className="logout-button"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
