
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import "./UserHome.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const getStatusClass = (status) => {
  switch (status) {
    case "Pending":
    case "pending":
      return "pending";

    case "Assigned":
    case "In Progress":
    case "in-progress":
      return "progress";

    case "Resolved":
    case "resolved":
      return "resolved";

    default:
      return "pending";
  }
};

const timeAgo = (date) => {
  if (!date) return "";

  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );

  if (seconds < 60) return "Reported just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `Reported ${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Reported ${hours} hr ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) {
    return `Reported ${days} day${days > 1 ? "s" : ""} ago`;
  }

  return `Reported on ${new Date(date).toLocaleDateString("en-IN")}`;
};

export default function UserHome() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchComplaints = async () => {
    try {
      setError("");

      const token = localStorage.getItem("cc_token");

      const res = await fetch(`${API}/api/complaints/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Could not load your complaints");
      }

      const data = await res.json();

      data.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      setComplaints(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();

    const interval = setInterval(fetchComplaints, 15000);

    const onFocus = () => fetchComplaints();
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const recent = complaints.slice(0, 3);

  return (
    <div className="user-home">
      <Navbar />

      {/* Welcome Section */}
      <section className="welcome-section">
        <div>
          <p className="welcome-small">Welcome to CleanConnect 👋</p>
          <h1>Keep Your Street Clean</h1>
          <p>
            Report waste problems, track complaints and help build a cleaner
            community.
          </p>
        </div>

        <div className="welcome-icon">♻️</div>
      </section>

      {/* Quick Actions */}
      <section className="home-section">
        <h2>Quick Actions</h2>

        <div className="action-grid">
          <div className="action-card complaint">
            <div className="action-icon">📝</div>
            <h3>Raise Complaint</h3>
            <p>Report garbage or sanitation problems in your area.</p>
            <Link to="/raise-complaint" className="action-button">
              Raise Complaint
            </Link>
          </div>

          <div className="action-card">
            <div className="action-icon">📋</div>
            <h3>My Complaints</h3>
            <p>
              View and track the status of your complaints. Check whether your
              reported issues are pending, in progress or resolved.
            </p>
            <Link to="/my-complaints" className="action-button">
              View Complaints
            </Link>
          </div>

          <div className="action-card">
            <div className="action-icon">⭐</div>
            <h3>Rating & Feedback</h3>
            <p>Rate completed services and share your feedback.</p>
            <Link to="/rating-feedback" className="action-button">
              Give Feedback
            </Link>
          </div>

          <div className="action-card">
            <div className="action-icon">♻️</div>
            <h3>Waste Awareness</h3>
            <p>Learn how to separate and dispose of waste correctly.</p>
            <Link to="/waste-awareness" className="action-button">
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Location / Map */}
      <section className="home-section">
        <h2>Cleanliness Map</h2>

        <div className="map-box">
          <div className="map-content">
            <div className="map-pin">📍</div>
            <h3>Your Location</h3>
            <p>
              View cleanliness issues and reported waste problems around your
              area.
            </p>
            <button>View Map</button>
          </div>
        </div>
      </section>

      {/* Recent Complaints */}
      <section className="home-section">
        <div className="section-heading">
          <h2>Recent Complaints</h2>
          <Link to="/my-complaints" className="view-all">
            View All
          </Link>
        </div>

        <div className="complaint-list">
          {loading ? (
            <p>Loading your complaints...</p>
          ) : error ? (
            <p>
              {error}{" "}
              <button className="view-all" onClick={fetchComplaints}>
                Retry
              </button>
            </p>
          ) : recent.length === 0 ? (
            <p>
              You haven't reported anything yet.{" "}
              <Link to="/raise-complaint">
                Raise your first complaint
              </Link>
            </p>
          ) : (
            recent.map((c) => (
              <div className="complaint-item" key={c._id}>
                <div>
                  <h3>{c.category}</h3>
                  <p>📍 {c.location || "Location not provided"}</p>
                  <small>{timeAgo(c.createdAt)}</small>
                </div>

                <span className={`status ${getStatusClass(c.status)}`}>
                  {c.status}
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Waste Awareness Banner */}
      <section className="awareness-section">
        <div>
          <h2>♻️ Waste Segregation Matters</h2>
          <p>
            Separate biodegradable and harmful waste at home to make waste
            collection easier and keep our streets cleaner.
          </p>
        </div>

        <Link to="/waste-awareness" className="action-button">
          Learn About Waste
        </Link>
      </section>
    </div>
  );
}
