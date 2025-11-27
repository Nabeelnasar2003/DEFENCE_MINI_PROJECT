const mongoose = require("mongoose");

const ScanSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  deviceName: String,

  // threat level
  risk: { type: String, enum: ["safe", "warning", "critical"] },

  details: Array,

  // NEW fields for live threat map
  latitude: { type: Number, default: null },
  longitude: { type: Number, default: null },

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Scan", ScanSchema);
