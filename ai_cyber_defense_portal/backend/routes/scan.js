const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Scan = require("../models/Scan");
const Incident = require("../models/Incident");

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";

// threat score (your current logic kept same)
function simpleScore(signals) {
  let score = 0;
  const reasons = [];

  if (signals.firewall === "off") { score += 25; reasons.push("Firewall OFF"); }
  if (signals.wifi === "open") { score += 20; reasons.push("Open Wi-Fi Network"); }
  if (signals.usb) { score += 25; reasons.push("Unknown USB Inserted"); }
  if ((signals.failedLogins || 0) >= 3) {
    score += Math.min(30, signals.failedLogins * 10);
    reasons.push(`${signals.failedLogins} failed login attempts`);
  }
  if (signals.antivirus === "outdated") { score += 15; reasons.push("Antivirus outdated"); }

  if (score > 100) score = 100;
  const level = score >= 60 ? "critical" : score >= 31 ? "medium" : "safe";

  return { score, level, reasons };
}

// ⭐ RUN DEVICE SCAN
router.post("/run", async (req, res) => {
  try {
    const { signals, deviceName } = req.body;

    // get logged user from token
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "No token" });

    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.uid);

    const result = simpleScore(signals);

    // Save scan history
    const scan = await Scan.create({
      userId: user._id,
      deviceName,
      risk: result.level,
      details: result.reasons
    });

    // Create incident only if medium or critical
    let createdIncident = null;
    if (result.level !== "safe") {
      createdIncident = await Incident.create({
        title: `Threat: ${result.level.toUpperCase()} detected`,
        reporterEmail: user.email,
        reporterName: user.fullName,
        role: user.role,
        deviceName,
        severity: result.score,
        level: result.level,
        details: result.reasons.join("; ")
      });
    }

    // 🔥 Real-time broadcast to Officer Dashboard (WebSockets)
    if (global.io) {
      global.io.emit("newThreat", {
        userName: user.fullName,
        deviceName,
        risk: result.level,
        score: result.score,
        details: result.reasons.join("; "),
        email: user.email,
        createdAt: new Date()
      });
    }

    return res.json({ ok: true, scan, incident: createdIncident });
  } catch (err) {
    console.log("Scan error:", err);
    return res.status(500).json({ ok: false, error: "server_error" });
  }
});

// ⭐ FETCH SCAN HISTORY FOR DASHBOARD
router.get("/history", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    const payload = jwt.verify(token, JWT_SECRET);

    const scans = await Scan.find({ userId: payload.uid }).sort({ createdAt: -1 });
    res.json(scans);
  } catch (err) {
    return res.status(500).json({ error: "server_error" });
  }
});

// ⭐ FETCH ONLY LAST SCAN (for Family Dashboard)
router.get("/history/last", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "No token" });

    const payload = jwt.verify(token, JWT_SECRET);

    const lastScan = await Scan.findOne({ userId: payload.uid })
      .sort({ createdAt: -1 });

    return res.json(lastScan || null);
  } catch (err) {
    console.log("Last scan error:", err);
    return res.status(500).json({ error: "server_error" });
  }
});




module.exports = router;
