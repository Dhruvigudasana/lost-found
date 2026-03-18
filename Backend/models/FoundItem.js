const mongoose = require("mongoose");

const answerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // who answered
  responses: [String], // multiple answers
  date: { type: Date, default: Date.now }
});

const foundItemSchema = new mongoose.Schema({
  itemName: { type: String, required: true },
  description: String,
  placeFound: String,
  dateFound: String,
  collectionPlace: String,
  image: String,
  founder: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  allotted: { type: Boolean, default: false },
  questions: [String], // what founder asked
  answers: [answerSchema] // who answered what
});

module.exports = mongoose.model("FoundItem", foundItemSchema);
