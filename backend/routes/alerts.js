const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { scoreSignals } = require('../utils/aiThreatEngine');
const Incident = require('../models/Incident');
const User = require('../models/User');

// POST alert from client (family device scan)
router.post('/scan', auth, async (req,res)=>{
  try {
    const signals = req.body.signals || {};
    const userEmail = req.user.email;
    const user = await User.findOne({ email: userEmail });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const result = scoreSignals(signals);
    if (result.level === 'critical' || result.level === 'medium') {
      // create incident and notify analysts (analyst notification is via DB poll for simplicity)
      const device = (user.devices && user.devices.length>0)?user.devices[user.devices.length-1].deviceId:'unknown';
      const inc = await Incident.create({
        title: `AI: ${result.level.toUpperCase()} detected on device`,
        reporterEmail: user.email,
        reporterName: user.fullName,
        role: user.role,
        deviceId: device,
        severity: result.score,
        details: result.reasons.join('; ')
      });
      return res.json({ ok:true, result, incident: inc });
    }

    res.json({ ok:true, result });
  } catch(e){ console.error(e); res.status(500).json({ error:'Server error' }); }
});

module.exports = router;
