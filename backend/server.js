
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();
console.log("Admin code loaded:", process.env.ADMIN_CODE ? "YES" : "NO");

const User = require("./models/user");

const app = express();

app.use(cors());
app.use(express.json());

// PROFILE ROUTES
app.use("/api/profile", require("./routes/profileRoutes"));

// COMPLAINT ROUTES
app.use("/api/complaints", require("./routes/complaint"));
app.use("/api/staff", require("./routes/staffroutes"));

// MONGODB CONNECTION
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected Successfully!"))
  .catch(err => console.log("MongoDB Error:", err.message));

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("CleanConnect Backend Running!");
});

// BUILD TOKEN + USER DETAILS
function authResponse(user) {
  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address || "",
      pincode: user.pincode || "",
      role: user.role
    }
  };
}

// SIGNUP API
app.post("/api/auth/signup", async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      address,
      pincode,
      password,
      role,
      adminCode
    } = req.body;

    if (!name || !phone || !email || !password) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    if (role === "admin") {
      if (
        !process.env.ADMIN_CODE ||
        adminCode !== process.env.ADMIN_CODE
      ) {
        return res.status(403).json({
          message: "Invalid admin code"
        });
      }
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { phone }]
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email or phone already registered"
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const allowedRoles = ["people", "staff", "admin"];
    const safeRole = allowedRoles.includes(role)
      ? role
      : "people";

    const user = await User.create({
      name,
      phone,
      email,
      address,
      pincode,
      passwordHash,
      role: safeRole
    });

    return res.status(201).json({
      message: "Account created successfully",
      ...authResponse(user)
    });

  } catch (error) {
    console.error("Signup error:", error);

    return res.status(500).json({
      message: error.message || "Signup failed"
    });
  }
});

// LOGIN API
app.post("/api/auth/login", async (req, res) => {
  try {
    const {
      emailOrPhone,
      password,
      adminCode
    } = req.body;

    if (!emailOrPhone || !password) {
      return res.status(400).json({
        message: "Please enter your email/phone and password"
      });
    }

    const user = await User.findOne({
      $or: [
        { email: emailOrPhone },
        { phone: emailOrPhone }
      ]
    });

    if (!user) {
      return res.status(401).json({
        message: "No account found with this email or phone number"
      });
    }

    const match = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!match) {
      return res.status(401).json({
        message: "Incorrect password"
      });
    }

    // ADMIN ACCESS CODE
    if (user.role === "admin") {
      if (
        !process.env.ADMIN_CODE ||
        adminCode !== process.env.ADMIN_CODE
      ) {
        return res.status(403).json({
          message: "Invalid admin access code"
        });
      }
    }

    return res.json({
      message: "Login successful",
      ...authResponse(user)
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Server error. Please try again later."
    });
  }
});

// ADMIN API
app.use("/api/admin", require("./routes/adminroutes"));

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
