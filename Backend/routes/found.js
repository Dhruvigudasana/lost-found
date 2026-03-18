const express = require("express");
const FoundItem = require("../models/FoundItem");
const verifyToken = require("../middleware/verifyToken");
const router = express.Router();
const Student = require("../models/Student");

// Add new found item
router.post("/add", verifyToken, async (req, res) => {
  try {
    const { itemName, description, placeFound, dateFound, collectionPlace, image, questions } = req.body;

    const newItem = new FoundItem({
      itemName,
      description,
      placeFound,
      dateFound,
      collectionPlace,
      image,
      founder: req.user.id,
      questions
    });

    await newItem.save();
    res.json({ message: "Item added successfully" });
  } catch (err) {
    console.error("Error in /add:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Get all items (Lost page)
router.get("/all", async (req, res) => {
  try {
    const items = await FoundItem.find({ allotted: false }).populate("founder", "name enrollment");
    res.json(items);
  } catch (err) {
    console.error("Error fetching all items:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Get my items (Profile)
router.get("/mine", verifyToken, async (req, res) => {
  try {
    const items = await FoundItem.find({ founder: req.user.id })
      .populate("answers.user", "name enrollment branch"); // ✅ populate answerer info
    res.json(items);
  } catch (err) {
    console.error("Error fetching my items:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


// Allot item (delete by founder)
router.delete("/allot/:id", verifyToken, async (req, res) => {
  try {
    const item = await FoundItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    if (item.founder.toString() !== req.user.id)
      return res.status(403).json({ message: "Not authorized" });

    await item.deleteOne();
    res.json({ message: "Item allotted and removed" });
  } catch (err) {
    console.error("Error in /allot:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// 🆕 Answer questions (Paste here 👇)
router.post("/answer/:id", verifyToken, async (req, res) => {
  try {
    const item = await FoundItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    // Prevent founder from answering their own questions
    if (item.founder.toString() === req.user.id)
      return res.status(403).json({ message: "Founder can't answer" });

    const { responses } = req.body;
    item.answers.push({ user: req.user.id, responses });
    await item.save();

    res.json({ message: "Answer submitted successfully" });
  } catch (err) {
    console.error("Error answering questions:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
