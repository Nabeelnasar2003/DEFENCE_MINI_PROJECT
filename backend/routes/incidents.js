// backend/routes/incidents.js
const express = require('express');
const router = express.Router();
const Incident = require('../models/Incident');
const jwt = require('jsonwebtoken');

function getPayload(req) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return null;
    return jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
  } catch(e) { return null; }
}

// GET all incidents (analyst) or own incidents (family/officer)
router.get('/', async (req, res) => {
  try {
    const payload = getPayload(req);
    if (!payload) return res.status(401).json({ error: 'unauth' });

    if (payload.role === 'analyst') {
      const all = await Incident.find().sort({ createdAt: -1 });
      return res.json(all);
    } else {
      const own = await Incident.find({ reporterEmail: payload.email }).sort({ createdAt: -1 });
      return res.json(own);
    }
  } catch (e) {
    console.error(e); res.status(500).json({ error: 'server_error' });
  }
});

// DELETE incident (analyst only)
router.delete('/:id', async (req, res) => {
  try {
    const payload = getPayload(req);
    if (!payload || payload.role !== 'analyst') return res.status(403).json({ error: 'forbidden' });
    await Incident.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'server_error' }); }
});

// MARK RESOLVED (analyst)
router.put('/:id/resolve', async (req,res) => {
  try {
    const payload = getPayload(req);
    if (!payload || payload.role !== 'analyst') return res.status(403).json({ error: 'forbidden' });
    const updated = await Incident.findByIdAndUpdate(req.params.id, { resolved: true }, { new: true });
    res.json(updated);
  } catch(e){ console.error(e); res.status(500).json({ error: 'server_error' }); }
});

// Get stats summary
router.get('/stats/summary', async (req,res) => {
  try {
    const critical = await Incident.countDocuments({ level: 'critical' });
    const medium = await Incident.countDocuments({ level: 'medium' });
    const safe = await Incident.countDocuments({ level: 'safe' });
    const total = await Incident.countDocuments();
    res.json({ critical, medium, safe, total });
  } catch(e){ console.error(e); res.status(500).json({ error: 'server_error' }); }
});

// 🔥 Officer Dashboard — fetch all threats for monitoring
router.get('/all', async (req, res) => {
  try {
    const payload = getPayload(req);
    if (!payload) return res.status(401).json({ error: 'unauth' });

    // Only officers & analysts can view all threats
    if (payload.role !== "officer" && payload.role !== "analyst") {
      return res.status(403).json({ error: "forbidden" });
    }

    // Fetch all incidents sorted newest first
    const list = await Incident.find().sort({ createdAt: -1 });

    // format response the frontend expects
    const formatted = list.map(i => ({
      userName: i.reporterName,
      details: i.details,
      risk: i.level,
      createdAt: i.createdAt,
      lat: i.lat || null,
      long: i.long || null
    }));

    return res.json(formatted);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "server_error" });
  }
});



module.exports = router;
