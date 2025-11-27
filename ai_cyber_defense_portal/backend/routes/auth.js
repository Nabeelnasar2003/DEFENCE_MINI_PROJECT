const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

// ---------- REGISTER ----------
router.post('/register', async (req, res) => {
  console.log("📥 Incoming Registration Payload:", req.body);

  try {
    let {
      fullName, email, password, mobileNumber,
      address, role, relation, designation, serviceId,
      officerName, officerId, lat, long
    } = req.body;

    // ⭐ Normalize role
    role = role?.toLowerCase();

    if (!fullName || !email || !password || !mobileNumber || !role)
      return res.json({ status: 'missing_fields' });

    const existing = await User.findOne({ $or: [{ email }, { mobileNumber }] });
    if (existing)
      return res.json({
        status: existing.email === email ? 'email_exists' : 'mobile_exists'
      });

    let officerReference = null;

    // 👉 For family users — attach to officer if provided
    if (role === "family") {
      if (officerId && mongoose.isValidObjectId(officerId)) {
        const officer = await User.findOne({ _id: officerId, role: "officer" });
        if (officer) officerReference = officer._id;
      } else if (officerName) {
        const officer = await User.findOne({ fullName: officerName, role: "officer" });
        if (officer) officerReference = officer._id;
      }
    }

    const created = await User.create({
      fullName,
      email,
      password, // ⚠ hashing required in production
      mobileNumber,
      address,
      role,
      relation,
      designation,
      serviceId,
      officerId: officerReference,
      lat: lat || null,
      long: long || null,
    });

    return res.json({
      status: 'success',
      assignedToOfficer: officerReference ? true : false,
      officerId: officerReference,
      user: created
    });

  } catch (err) {
    console.error("❌ REGISTER ERROR:", err);
    return res.json({ status: 'server_error' });
  }
});

// ---------- LOGIN ----------
router.post('/login', async (req, res) => {
  try {
    const { email, password, lat, long } = req.body; // receive lat/long from frontend
    const user = await User.findOne({ email });

    if (!user) return res.json({ status: 'not_found' });
    if (user.password !== password) return res.json({ status: 'wrong_password' });

    // ⭐ Update user's current location on login
    if (lat && long) {
      user.lat = lat;
      user.long = long;
      await user.save();
    }

    const token = jwt.sign(
      { uid: user._id.toString(), role: user.role },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.json({
      status: 'success',
      token,
      user
    });

  } catch (err) {
    console.error("❌ LOGIN ERROR:", err);
    return res.json({ status: 'server_error' });
  }
});

// ---------- PROFILE ----------
router.get('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(decoded.uid).select("-password");
    if (!user) return res.json({ status: "not_found" });

    return res.json({ status: "success", user });

  } catch (err) {
    return res.json({ status: "invalid_token" });
  }
});

// ---------- ASSIGN OFFICER manually ----------
router.put("/assign-officer", async (req, res) => {
  try {
    const { userId, officerId } = req.body;

    if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(officerId))
      return res.json({ status: "invalid_id" });

    const officer = await User.findById(officerId);
    if (!officer || officer.role.toLowerCase() !== "officer")
      return res.json({ status: "not_officer" });

    await User.findByIdAndUpdate(userId, { officerId });

    return res.json({ status: "assigned_successfully" });

  } catch (err) {
    console.error("❌ ASSIGN OFFICER ERROR", err);
    return res.status(500).json({ status: "server_error" });
  }
});

module.exports = router;
