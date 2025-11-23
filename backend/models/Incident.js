// backend/models/Incident.js
const mongoose = require('mongoose');

const IncidentSchema = new mongoose.Schema({
  title: String,
  reporterEmail: String,
  reporterName: String,
  role: String,
  deviceId: String,
  severity: Number,        // 0-100
  level: { type: String, enum: ['safe','medium','critical'], default: 'safe' },
  details: String,
  resolved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Incident', IncidentSchema);
