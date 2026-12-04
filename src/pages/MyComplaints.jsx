
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000")
  .replace(/\/$/, "");

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchComplaints = async () => {
    try {
      setError("");

      const token = localStorage.getItem("cc_token");

      const response = await fetch(`${API}/api/complaints/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to load your complaints");
      }

      const data = await response.json();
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

  return (
    <div className="user-home">
      <Navbar />

      <div className="page-container">
        <h1>My Complaints</h1>
        <p>Track the complaints you have reported.</p>

        <div className="complaint-list">

          {loading ? (
            <p>Loading your complaints...</p>

          ) : error ? (
            <p>
              {error}{" "}
              <button onClick={fetchComplaints}>Retry</button>
            </p>

          ) : complaints.length === 0 ? (
            <p>You haven't reported any complaints yet.</p>

          ) : (
            complaints.map((complaint) => (
              <div className="complaint-item" key={complaint._id}>
                <div>
                  <h3>{complaint.category}</h3>

                  <p>Complaint ID: {complaint._id}</p>

                  <p>
                    📍 {complaint.location}
                  </p>

                  <small>
                    📅 {new Date(complaint.date).toLocaleDateString("en-IN")}
                  </small>
                </div>

                <span
                  className={`status ${
                    complaint.status === "Pending"
                      ? "pending"
                      : complaint.status === "In Progress"
                      ? "progress"
                      : complaint.status === "Resolved"
                      ? "resolved"
                      : "pending"
                  }`}
                >
                  {complaint.status}
                </span>
              </div>
            ))
          )}

        </div>
      </div>
    </div>
  );
}
