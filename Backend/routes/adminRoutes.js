const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const admin = await Admin.findOne({ email });
  if (!admin) return res.status(401).json({ message: "Admin not found" });

  const isMatch = await bcrypt.compare(password, admin.password);
  if (!isMatch) return res.status(401).json({ message: "Invalid password" });

  const token = jwt.sign(
    { id: admin._id, role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({ token });
});


// 🔒 PROTECTED ADMIN ROUTE (ADD THIS)
router.get("/dashboard", auth, async (req, res) => {
  try {
    // simple stats for dashboard
    const userCount = await require("../models/User").countDocuments();
    const foundCount = await require("../models/FoundItem").countDocuments();
    const allottedCount = await require("../models/FoundItem").countDocuments({ allotted: true });
    res.json({ message: "Welcome Admin Dashboard", stats: { users: userCount, found: foundCount, allotted: allottedCount } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all users
router.get("/users", auth, async (req, res) => {
  try {
    const users = await require("../models/User").find({}, "name enrollment department branch");
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete a user
router.delete("/user/:id", auth, async (req, res) => {
  try {
    await require("../models/User").findByIdAndDelete(req.params.id);
    res.json({ message: "User removed" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all found items
router.get("/found", auth, async (req, res) => {
  try {
    const FoundItem = require("../models/FoundItem");
    const items = await FoundItem.find().populate("founder", "name enrollment");
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Update found item (e.g., mark allotted/resolved)
router.patch("/found/:id", auth, async (req, res) => {
  try {
    const FoundItem = require("../models/FoundItem");
    const { allotted } = req.body;
    await FoundItem.findByIdAndUpdate(req.params.id, { allotted });
    res.json({ message: "Found item updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete a found item
router.delete("/found/:id", auth, async (req, res) => {
  try {
    const FoundItem = require("../models/FoundItem");
    await FoundItem.findByIdAndDelete(req.params.id);
    res.json({ message: "Found item deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
