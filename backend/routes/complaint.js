
const express = require("express");
const router = express.Router();

const Complaint = require("../models/complaint");
const { protect, restrictTo } = require("../middleware/authmiddleware");

console.log("COMPLAINT ROUTES FILE LOADED");

// TEST ROUTE
router.get("/test", (req, res) => {
  res.send("Complaint route is working!");
});

// GET MY COMPLAINTS
router.get("/my", protect, restrictTo("people"), async (req, res) => {
  try {
    const complaints = await Complaint.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json(complaints);

  } catch (error) {
    console.error("Fetch complaints error:", error);

    return res.status(500).json({
      message: "Failed to fetch complaints"
    });
  }
});

// REGISTER COMPLAINT
router.post("/", protect, restrictTo("people"), async (req, res) => {
  try {
    const { category, location, date, description, image } = req.body;

    if (!category || !location || !date || !description) {
      return res.status(400).json({
        message: "Please fill in all required fields"
      });
    }

    const complaint = await Complaint.create({
      user: req.user._id,
      category,
      location,
      date,
      description,
      image: image || ""
    });

    return res.status(201).json({
      message: "Complaint registered successfully!",
      complaint
    });

  } catch (error) {
    console.error("Complaint registration error:", error);

    return res.status(500).json({
      message: error.message || "Failed to register complaint"
    });
  }
});

module.exports = router;
