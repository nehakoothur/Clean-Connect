
const express = require("express");
const router = express.Router();

const Complaint = require("../models/complaint");
const { protect, restrictTo } = require("../middleware/authmiddleware");

router.use(protect, restrictTo("staff"));

// GET COMPLAINTS ASSIGNED TO LOGGED-IN STAFF
router.get("/complaints", async (req, res) => {
  try {
    const complaints = await Complaint.find({
      assignedTo: req.user._id
    }).sort({ createdAt: -1 });

    const result = complaints.map((complaint) => {
      const item = complaint.toObject();

      const statusMap = {
        "Pending": "pending",
        "Assigned": "pending",
        "In Progress": "in-progress",
        "Resolved": "resolved"
      };

      item.status = statusMap[item.status] || "pending";

      return item;
    });

    res.status(200).json(result);

  } catch (error) {
    console.error("Staff complaints error:", error);
    res.status(500).json({
      message: "Failed to load assigned complaints"
    });
  }
});

// UPDATE COMPLAINT STATUS
router.put("/complaints/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const statusMap = {
      "in-progress": "In Progress",
      "resolved": "Resolved"
    };

    if (!statusMap[status]) {
      return res.status(400).json({
        message: "Invalid complaint status"
      });
    }

    const complaint = await Complaint.findOneAndUpdate(
      {
        _id: req.params.id,
        assignedTo: req.user._id
      },
      {
        status: statusMap[status]
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!complaint) {
      return res.status(404).json({
        message: "Assigned complaint not found"
      });
    }

    const result = complaint.toObject();

    result.status =
      status === "in-progress" ? "in-progress" : "resolved";

    res.status(200).json(result);

  } catch (error) {
    console.error("Staff status update error:", error);
    res.status(500).json({
      message: "Failed to update complaint status"
    });
  }
});

module.exports = router;

console.log('STAFF ROUTES FILE LOADED');
