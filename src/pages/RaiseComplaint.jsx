
import { useState } from "react";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import "./UserHome.css";

export default function RaiseComplaint() {
  const [form, setForm] = useState({
    category: "",
    location: "",
    date: "",
    description: "",
  });

  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleImageChange(e) {
    setImage(e.target.files[0] || null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.category ||
      !form.location.trim() ||
      !form.date ||
      !form.description.trim()
    ) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/complaints", {
        ...form,
        location: form.location.trim(),
        description: form.description.trim(),
      });

      setSuccess(
        response.data.message || "Complaint registered successfully!"
      );

      setForm({
        category: "",
        location: "",
        date: "",
        description: "",
      });

      setImage(null);
      e.target.reset();

    } catch (err) {
      console.error("Complaint submission error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to register complaint. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="user-home">
      <Navbar />

      <div className="page-container">
        <h1>Raise a Complaint</h1>
        <p>Report a waste or sanitation problem in your area.</p>

        <form className="complaint-form" onSubmit={handleSubmit}>
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}

          <label>Waste Category</label>

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">Select category</option>
            <option value="Garbage Accumulation">
              Garbage Accumulation
            </option>
            <option value="Overflowing Dustbin">
              Overflowing Dustbin
            </option>
            <option value="Roadside Waste">
              Roadside Waste
            </option>
            <option value="Other">Other</option>
          </select>

          <label>Location</label>

          <input
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="Enter the waste location"
            required
          />

          <label>Date</label>

          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
          />

          <label>Description</label>

          <textarea
            name="description"
            rows="5"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the problem..."
            required
          />

          <label>Upload Picture</label>

          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />

          {image && (
            <p>Selected picture: {image.name}</p>
          )}

          <button type="submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Complaint"}
          </button>
        </form>
      </div>
    </div>
  );
}
