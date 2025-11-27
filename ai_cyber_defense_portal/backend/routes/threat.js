// backend/routes/threats.js
const express = require("express");
const router = express.Router();
const Incident = require("../models/Incident");
const jwt = require("jsonwebtoken");

function getPayload(req) {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return null;
    return jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
  } catch {
    return null;
  }
}

// 🔹 Get all incidents
router.get("/all", async (req, res) => {
  try {
    const payload = getPayload(req);
    if (!payload) return res.status(401).json({ error: "No token" });

    let incidents;
    if (payload.role === "officer") {
      incidents = await Incident.find().sort({ createdAt: -1 });
    } else {
      incidents = await Incident.find({ reporterEmail: payload.email }).sort({ createdAt: -1 });
    }

    res.json(incidents);
  } catch (e) {
    console.log(e);
    res.status(500).json({ error: "server_error" });
  }
});

// 🔹 Get CRITICAL threats only
router.get("/critical", async (req, res) => {
  try {
    const payload = getPayload(req);
    if (!payload) return res.status(401).json({ error: "No token" });

    let criticalThreats;
    if (payload.role === "officer") {
      criticalThreats = await Incident.find({ severity: "critical" }).sort({ createdAt: -1 });
    } else {
      criticalThreats = await Incident.find({
        severity: "critical",
        reporterEmail: payload.email
      }).sort({ createdAt: -1 });
    }

    res.json({
      status: "success",
      criticalThreats
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ error: "server_error" });
  }
});

// 🔹 Dashboard stats (total, safe, medium, critical)
router.get("/stats", async (req, res) => {
  try {
    const payload = getPayload(req);
    if (!payload) return res.status(401).json({ error: "No token" });

    let filter = payload.role === "officer" ? {} : { reporterEmail: payload.email };

    const total = await Incident.countDocuments(filter);
    const safe = await Incident.countDocuments({ ...filter, severity: "safe" });
    const medium = await Incident.countDocuments({ ...filter, severity: "medium" });
    const critical = await Incident.countDocuments({ ...filter, severity: "critical" });

    res.json({
      status: "success",
      stats: { total, safe, medium, critical }
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ error: "server_error" });
  }
});

module.exports = router;
