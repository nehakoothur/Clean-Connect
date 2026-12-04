
import Navbar from "../components/Navbar";
import { useState } from "react";

export default function RatingFeedback() {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (rating === 0) {
      alert("Please select a rating!");
      return;
    }

    alert("Thank you for your feedback!");

    setRating(0);
    setFeedback("");
  }

  return (
    <div className="user-home">
      <Navbar />

      <div className="page-container">
        <h1>Rating & Feedback</h1>
        <p>Share your experience after your complaint is resolved.</p>

        <form className="complaint-form" onSubmit={handleSubmit}>

          <label>Rate the Service</label>

          <div
            style={{
              display: "flex",
              gap: "10px",
              margin: "15px 0",
            }}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => setRating(star)}
                style={{
                  background: "white",
                  border: rating >= star
                    ? "2px solid #f5b400"
                    : "2px solid #888",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "32px",
                  width: "55px",
                  height: "55px",
                  color: rating >= star ? "#f5b400" : "#888",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "0.2s",
                }}
              >
                {rating >= star ? "★" : "☆"}
              </button>
            ))}
          </div>

          <p>
            {rating === 0
              ? "Please select your rating"
              : `You selected ${rating} out of 5 stars`}
          </p>

          <label>Feedback</label>

          <textarea
            rows="6"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Write your feedback..."
          />

          <button type="submit">Submit Feedback</button>

        </form>
      </div>
    </div>
  );
}
