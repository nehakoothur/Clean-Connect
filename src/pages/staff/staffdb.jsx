
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./StaffDashboard.css";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000")
  .replace(/\/$/, "");

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("cc_token")}`,
});

const NAV_ITEMS = [
  { key: "overview", label: "Overview" },
  { key: "tasks", label: "My Tasks" },
  { key: "history", label: "History" },
];

export default function StaffDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState("in-progress");
  const [saving, setSaving] = useState(false);

  // Fetch complaints assigned to this staff member
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch(`${API}/api/staff/complaints`, {
        headers: authHeaders(),
      });

      if (!res.ok) {
        throw new Error("Failed to load complaints");
      }

      const data = await res.json();
      setComplaints(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // Dashboard statistics
  const stats = useMemo(
    () => ({
      total: complaints.length,
      pending: complaints.filter((c) => c.status === "pending").length,
      progress: complaints.filter((c) => c.status === "in-progress").length,
      resolved: complaints.filter((c) => c.status === "resolved").length,
    }),
    [complaints]
  );

  // Search and filter complaints
  const visible = useMemo(() => {
    let list = complaints;

    if (activeTab === "tasks") {
      list = list.filter((c) =>
        ["pending", "in-progress"].includes(c.status)
      );
    } else if (activeTab === "history") {
      list = list.filter((c) => c.status === "resolved");
    }

    if (statusFilter !== "all") {
      list = list.filter((c) => c.status === statusFilter);
    }

    const q = search.trim().toLowerCase();

    if (q) {
      list = list.filter(
        (c) =>
          c.category?.toLowerCase().includes(q) ||
          c.location?.toLowerCase().includes(q)
      );
    }

    return list;
  }, [complaints, activeTab, statusFilter, search]);

  // Open update modal
  const openModal = (complaint) => {
    setSelected(complaint);

    setNewStatus(
      complaint.status === "pending"
        ? "in-progress"
        : complaint.status
    );
  };

  const closeModal = () => {
    setSelected(null);
  };

  // Update complaint status
  const handleUpdate = async () => {
    if (!selected) return;

    try {
      setSaving(true);

      const res = await fetch(
        `${API}/api/staff/complaints/${selected._id}/status`,
        {
          method: "PUT",
          headers: authHeaders(),
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (!res.ok) {
        throw new Error("Failed to update status");
      }

      const updated = await res.json();

      setComplaints((prev) =>
        prev.map((c) =>
          c._id === selected._id
            ? { ...c, ...updated }
            : c
        )
      );

      closeModal();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "-";

  const initial = user?.name?.charAt(0)?.toUpperCase() || "S";

  return (
    <div className="staff-dashboard">

      {/* Sidebar */}
      <aside className="staff-sidebar">
        <div className="staff-logo">
          Clean<span>Connect</span>
        </div>

        <ul className="staff-nav">
          {NAV_ITEMS.map((item) => (
            <li
              key={item.key}
              className={`staff-nav-item ${
                activeTab === item.key ? "active" : ""
              }`}
              onClick={() => setActiveTab(item.key)}
            >
              {item.label}
            </li>
          ))}
        </ul>

        <button className="staff-logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      {/* Main */}
      <main className="staff-main">

        <div className="staff-topbar">
          <div className="staff-welcome">
            <h1>Welcome, {user?.name || "Staff"}</h1>
            <p>Here are the sanitation complaints assigned to you.</p>
          </div>

          <div className="staff-profile">
            <div className="staff-avatar">{initial}</div>

            <div>
              <div className="staff-profile-name">
                {user?.name || "Staff"}
              </div>
              <div className="staff-profile-role">Staff / Worker</div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="staff-stats">

          <div className="staff-stat-card">
            <div className="staff-stat-label">Total Assigned</div>
            <div className="staff-stat-value">{stats.total}</div>
          </div>

          <div className="staff-stat-card pending">
            <div className="staff-stat-label">Pending</div>
            <div className="staff-stat-value">{stats.pending}</div>
          </div>

          <div className="staff-stat-card progress">
            <div className="staff-stat-label">In Progress</div>
            <div className="staff-stat-value">{stats.progress}</div>
          </div>

          <div className="staff-stat-card resolved">
            <div className="staff-stat-label">Resolved</div>
            <div className="staff-stat-value">{stats.resolved}</div>
          </div>

        </div>

        {/* Complaints Table */}
        <section className="staff-section">

          <div className="staff-section-header">

            <h2 className="staff-section-title">
              {activeTab === "history"
                ? "Completed Complaints"
                : activeTab === "tasks"
                ? "Active Tasks"
                : "All Complaints"}
            </h2>

            <div className="staff-filters">

              <input
                className="staff-search"
                type="text"
                placeholder="Search category or location"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                className="staff-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All status</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In progress</option>
                <option value="resolved">Resolved</option>
              </select>

            </div>
          </div>

          {loading ? (
            <div className="staff-loading">
              Loading complaints...
            </div>
          ) : error ? (
            <div className="staff-empty">
              {error}{" "}
              <button
                className="staff-btn staff-btn-outline"
                onClick={fetchComplaints}
              >
                Retry
              </button>
            </div>
          ) : visible.length === 0 ? (
            <div className="staff-empty">
              No complaints found.
            </div>
          ) : (

            <div className="staff-table-wrap">
              <table className="staff-table">

                <thead>
                  <tr>
                    <th>Complaint</th>
                    <th>Location</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {visible.map((c) => (
                    <tr key={c._id}>

                      <td>{c.category || "-"}</td>

                      <td>{c.location || "-"}</td>

                      <td>{formatDate(c.createdAt || c.date)}</td>

                      <td>
                        <span className={`staff-badge ${c.status}`}>
                          {c.status}
                        </span>
                      </td>

                      <td>
                        <div className="staff-actions">
                          <button
                            className="staff-btn staff-btn-primary"
                            onClick={() => openModal(c)}
                            disabled={c.status === "resolved"}
                          >
                            Update
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          )}

        </section>
      </main>

      {/* Update Status Modal */}
      {selected && (
        <div
          className="staff-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="staff-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <h2>Update: {selected.category}</h2>

            {selected.image && (
              <img
                className="staff-task-image"
                src={selected.image}
                alt="Complaint"
              />
            )}

            <p className="staff-task-meta">
              {selected.description}
            </p>

            <div className="staff-form-group">
              <label htmlFor="staff-status">Status</label>

              <select
                id="staff-status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              >
                <option value="in-progress">In progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            <div className="staff-modal-footer">

              <button
                className="staff-btn staff-btn-outline"
                onClick={closeModal}
              >
                Cancel
              </button>

              <button
                className="staff-btn staff-btn-primary"
                onClick={handleUpdate}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save"}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
