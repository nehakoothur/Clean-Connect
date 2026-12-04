
const express = require("express");
const router = express.Router();
console.log("ADMIN ROUTES FILE LOADED");

const { protect, restrictTo } = require("../middleware/authmiddleware");
const Complaint = require("../models/complaint");
const User = require("../models/user");

// Status values must match complaint.js
const STATUSES = ["Pending", "Assigned", "In Progress", "Resolved"];

router.use(protect, restrictTo("admin"));

// GET /api/admin/stats
router.get("/stats", async (req, res) => {
  try {
    const [
      total,
      pending,
      inProgress,
      resolved,
      staff,
      people
    ] = await Promise.all([
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: "Pending" }),
      Complaint.countDocuments({
        status: { $in: ["Assigned", "In Progress"] }
      }),
      Complaint.countDocuments({ status: "Resolved" }),
      User.countDocuments({ role: "staff" }),
      User.countDocuments({ role: "people" })
    ]);

    res.json({ total, pending, inProgress, resolved, staff, people });

  } catch (err) {
    console.error("Admin stats error:", err);
    res.status(500).json({ message: "Could not load stats" });
  }
});

// GET /api/admin/complaints
router.get("/complaints", async (req, res) => {
  try {
    const filter = {};

    console.log("ADMIN FETCHING COMPLAINTS");
    console.log("Database:", Complaint.db.name);
    console.log(
      "Total complaints:",
      await Complaint.countDocuments()
    );

    if (req.query.status && statusMap[req.query.status]) {
      filter.status = statusMap[req.query.status];
    }

    const complaints = await Complaint.find(filter)
      .populate("user", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(complaints);

  } catch (err) {
    console.error("Admin complaints error:", err);
    res.status(500).json({ message: "Could not load complaints" });
  }
});

// PATCH /api/admin/complaints/:id/assign
router.patch("/complaints/:id/assign", async (req, res) => {
  try {
    const { staffId } = req.body;

    const staff = await User.findOne({
      _id: staffId,
      role: "staff"
    });

    if (!staff) {
      return res.status(400).json({ message: "Staff member not found" });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      {
        assignedTo: staffId,
        status: "Assigned"
      },
      {
        new: true,
        runValidators: true
      }
    )
      .populate("user", "name email")
      .populate("assignedTo", "name email");

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json(complaint);

  } catch (err) {
    console.error("Assign complaint error:", err);
    res.status(500).json({ message: "Could not assign complaint" });
  }
});

// PATCH /api/admin/complaints/:id/status
router.patch("/complaints/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const statusMap = {
      pending: "Pending",
      assigned: "Assigned",
      "in-progress": "In Progress",
      resolved: "Resolved"
    };

    if (!statusMap[status]) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status: statusMap[status] },
      { new: true, runValidators: true }
    )
      .populate("user", "name email")
      .populate("assignedTo", "name email");

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json(complaint);

  } catch (err) {
    console.error("Update complaint status error:", err);
    res.status(500).json({ message: "Could not update status" });
  }
});

// DELETE /api/admin/complaints/:id
router.delete("/complaints/:id", async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json({ message: "Complaint deleted" });

  } catch (err) {
    console.error("Delete complaint error:", err);
    res.status(500).json({ message: "Could not delete complaint" });
  }
});

// GET /api/admin/staff
router.get("/staff", async (req, res) => {
  try {
    const staff = await User.find({ role: "staff" })
      .select("-password -passwordHash")
      .sort({ name: 1 });

    res.json(staff);

  } catch (err) {
    console.error("Fetch staff error:", err);
    res.status(500).json({ message: "Could not load staff" });
  }
});

// GET /api/admin/users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: "admin" } })
      .select("-password -passwordHash")
      .sort({ createdAt: -1 });

    res.json(users);

  } catch (err) {
    console.error("Fetch users error:", err);
    res.status(500).json({ message: "Could not load users" });
  }
});

// DELETE /api/admin/users/:id
router.delete("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        message: "Admin accounts cannot be removed here"
      });
    }

    await user.deleteOne();

    res.json({ message: "User removed" });

  } catch (err) {
    console.error("Remove user error:", err);
    res.status(500).json({ message: "Could not remove user" });
  }
});

module.exports = router;
