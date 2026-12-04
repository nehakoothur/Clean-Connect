
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import "./AdminDashboard.css";

const API = import.meta.env?.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api/admin`
  : "http://localhost:5000/api/admin";

const STATUS_LABELS = {
  Pending: "Pending",
  Assigned: "Assigned",
  "In Progress": "In progress",
  Resolved: "Resolved",
};

const FILTERS = [
  "all",
  "pending",
  "assigned",
  "in-progress",
  "resolved",
];

const STATUS_TO_BACKEND = {
  pending: "Pending",
  assigned: "Assigned",
  "in-progress": "In Progress",
  resolved: "Resolved",
};

const STATUS_TO_FRONTEND = {
  Pending: "pending",
  Assigned: "assigned",
  "In Progress": "in-progress",
  Resolved: "resolved",
};

export default function AdminDashboard() {
  console.log("ADMIN DASHBOARD COMPONENT LOADED");
  const { user, logout } = useAuth();

  const [tab, setTab] = useState("complaints");
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [staff, setStaff] = useState([]);
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // API request with authentication
  const request = useCallback(async (path, options = {}) => {
    console.log("ADMIN API URL:", `${API}${path}`);
    const token = localStorage.getItem("cc_token");

    const res = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  }, []);

  // Load dashboard information
  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const query = filter === "all"
        ? ""
        : `?status=${filter}`;

      const [s, c, st, u] = await Promise.all([
        request("/stats"),
        request(`/complaints${query}`),
        request("/staff"),
        request("/users"),
      ]);

      setStats(s);
      setComplaints(c);
      setStaff(st);
      setUsers(u);

    } catch (err) {
      console.error("Admin dashboard error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [request, filter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Update complaint in frontend
  const updateComplaint = (updated) => {
    setComplaints((list) =>
      list.map((c) =>
        c._id === updated._id ? updated : c
      )
    );
  };

  // Assign complaint to staff
  const assign = async (id, staffId) => {
    if (!staffId) return;

    try {
      const updated = await request(
        `/complaints/${id}/assign`,
        {
          method: "PATCH",
          body: JSON.stringify({ staffId }),
        }
      );

      updateComplaint(updated);

      const newStats = await request("/stats");
      setStats(newStats);

    } catch (err) {
      setError(err.message);
    }
  };

  // Change complaint status
  const changeStatus = async (id, status) => {
    try {
      const backendStatus = STATUS_TO_BACKEND[status];

      const updated = await request(
        `/complaints/${id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: backendStatus }),
        }
      );

      updateComplaint(updated);

      const newStats = await request("/stats");
      setStats(newStats);

    } catch (err) {
      setError(err.message);
    }
  };

  // Delete complaint
  const deleteComplaint = async (id) => {
    if (!window.confirm("Delete this complaint? This cannot be undone.")) {
      return;
    }

    try {
      await request(`/complaints/${id}`, {
        method: "DELETE",
      });

      setComplaints((list) =>
        list.filter((c) => c._id !== id)
      );

      const newStats = await request("/stats");
      setStats(newStats);

    } catch (err) {
      setError(err.message);
    }
  };

  // Remove user
  const removeUser = async (id) => {
    if (!window.confirm("Remove this account? This cannot be undone.")) {
      return;
    }

    try {
      await request(`/users/${id}`, {
        method: "DELETE",
      });

      setUsers((list) =>
        list.filter((u) => u._id !== id)
      );

      setStaff((list) =>
        list.filter((u) => u._id !== id)
      );

      const newStats = await request("/stats");
      setStats(newStats);

    } catch (err) {
      setError(err.message);
    }
  };

  // Statistics
  const statCards = stats
    ? [
        {
          label: "Total complaints",
          value: stats.total,
        },
        {
          label: "Waiting for action",
          value: stats.pending,
          tone: "pending",
        },
        {
          label: "Being handled",
          value: stats.inProgress,
          tone: "progress",
        },
        {
          label: "Resolved",
          value: stats.resolved,
          tone: "resolved",
        },
      ]
    : [];

  return (
    <div className="ad-shell">

      {/* Header */}
      <header className="ad-top">
        <div>
          <h1 className="ad-title">CleanConnect admin</h1>
          <p className="ad-sub">
            Signed in as {user?.name || "Admin"}
          </p>
        </div>

        <button
          className="ad-btn ad-btn-ghost"
          onClick={logout}
        >
          Log out
        </button>
      </header>

      {/* Error */}
      {error && (
        <div className="ad-error" role="alert">
          {error}

          <button
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            Dismiss
          </button>

          <button onClick={loadAll}>
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="ad-stats" aria-label="Summary">
        {statCards.map((s) => (
          <div
            key={s.label}
            className={`ad-stat ${s.tone ? `tone-${s.tone}` : ""}`}
          >
            <span className="ad-stat-value">
              {s.value}
            </span>

            <span className="ad-stat-label">
              {s.label}
            </span>
          </div>
        ))}
      </section>

      {/* Navigation */}
      <nav className="ad-tabs" role="tablist">
        {[
          ["complaints", "Complaints"],
          ["staff", `Staff (${staff.length})`],
          [
            "users",
            `Residents (${users.filter((u) => u.role === "people").length})`,
          ],
        ].map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            className={`ad-tab ${tab === key ? "is-active" : ""}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </nav>

      {loading && (
        <p className="ad-empty">Loading...</p>
      )}

      {/* Complaints */}
      {!loading && tab === "complaints" && (
        <section>

          <div className="ad-filters">
            {FILTERS.map((f) => (
              <button
                key={f}
                className={`ad-chip ${filter === f ? "is-active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f === "all"
                  ? "All"
                  : STATUS_LABELS[STATUS_TO_BACKEND[f]]}
              </button>
            ))}
          </div>

          {complaints.length === 0 ? (
            <p className="ad-empty">
              No complaints match this filter.
            </p>
          ) : (

            <div className="ad-table-wrap">
              <table className="ad-table">

                <thead>
                  <tr>
                    <th>Complaint</th>
                    <th>Location</th>
                    <th>Reported by</th>
                    <th>Assigned to</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>

                <tbody>
                  {complaints.map((c) => (

                    <tr key={c._id}>

                      <td>
                        <strong>{c.category}</strong>

                        <div className="ad-muted">
                          {c.description}
                          {" · "}
                          {c.createdAt
                            ? new Date(c.createdAt).toLocaleDateString()
                            : "—"}
                        </div>
                      </td>

                      <td>{c.location || "—"}</td>

                      <td>
                        {c.user?.name || "Unknown"}
                      </td>

                      <td>
                        <select
                          className="ad-select"
                          value={c.assignedTo?._id || ""}
                          onChange={(e) =>
                            assign(c._id, e.target.value)
                          }
                          aria-label={`Assign ${c.category}`}
                        >
                          <option value="">
                            Unassigned
                          </option>

                          {staff.map((s) => (
                            <option
                              key={s._id}
                              value={s._id}
                            >
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td>
                        <select
                          className={`ad-select status-${STATUS_TO_FRONTEND[c.status] || "pending"}`}
                          value={STATUS_TO_FRONTEND[c.status] || "pending"}
                          onChange={(e) =>
                            changeStatus(c._id, e.target.value)
                          }
                          aria-label={`Status of ${c.category}`}
                        >
                          {FILTERS
                            .filter((f) => f !== "all")
                            .map((val) => (
                              <option key={val} value={val}>
                                {STATUS_LABELS[STATUS_TO_BACKEND[val]]}
                              </option>
                            ))}
                        </select>
                      </td>

                      <td>
                        <button
                          className="ad-btn ad-btn-danger"
                          onClick={() => deleteComplaint(c._id)}
                        >
                          Delete
                        </button>
                      </td>

                    </tr>

                  ))}
                </tbody>

              </table>
            </div>

          )}

        </section>
      )}

      {/* Staff */}
      {!loading && tab === "staff" && (
        <PeopleTable
          rows={staff}
          empty="No staff accounts yet. Staff appear here after they sign up."
          onRemove={removeUser}
        />
      )}

      {/* Residents */}
      {!loading && tab === "users" && (
        <PeopleTable
          rows={users.filter((u) => u.role === "people")}
          empty="No resident accounts yet."
          onRemove={removeUser}
        />
      )}

    </div>
  );
}

// Reusable user table
function PeopleTable({ rows, empty, onRemove }) {
  if (rows.length === 0) {
    return (
      <p className="ad-empty">{empty}</p>
    );
  }

  return (
    <div className="ad-table-wrap">
      <table className="ad-table">

        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Joined</th>
            <th />
          </tr>
        </thead>

        <tbody>
          {rows.map((u) => (

            <tr key={u._id}>

              <td>
                <strong>{u.name}</strong>
              </td>

              <td>{u.email}</td>

              <td>
                {u.createdAt
                  ? new Date(u.createdAt).toLocaleDateString()
                  : "—"}
              </td>

              <td>
                <button
                  className="ad-btn ad-btn-danger"
                  onClick={() => onRemove(u._id)}
                >
                  Remove
                </button>
              </td>

            </tr>

          ))}
        </tbody>

      </table>
    </div>
  );
}
