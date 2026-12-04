console.log("PROFILE ROUTES FILE LOADED");
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authmiddleware");
const User = require("../models/user");

// GET LOGGED-IN USER PROFILE
router.get("/", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-passwordHash");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      user
    });

  } catch (error) {
    console.error("Get profile error:", error);

    res.status(500).json({
      message: "Could not load profile"
    });
  }
});

// UPDATE LOGGED-IN USER PROFILE
router.patch("/", protect, async (req, res) => {
  try {
    const { name, phone, email, address, pincode } = req.body;

    // Validate required fields
    if (
      typeof name !== "string" ||
      typeof phone !== "string" ||
      typeof email !== "string" ||
      !name.trim() ||
      !phone.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        message: "Name, phone and email are required"
      });
    }

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim().toLowerCase();

    const cleanAddress =
      typeof address === "string" ? address.trim() : "";

    const cleanPincode =
      typeof pincode === "string" ? pincode.trim() : "";

    // Check whether another account uses this email or phone
    const existingUser = await User.findOne({
      _id: { $ne: req.user._id },
      $or: [
        { email: cleanEmail },
        { phone: cleanPhone }
      ]
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email or phone is already registered"
      });
    }

    // Update MongoDB document
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          address: cleanAddress,
          pincode: cleanPincode
        }
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-passwordHash");

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser
    });

  } catch (error) {
    console.error("Update profile error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email or phone is already registered"
      });
    }

    res.status(500).json({
      message: "Could not update profile",
      error: error.message
    });
  }
});

module.exports = router;
