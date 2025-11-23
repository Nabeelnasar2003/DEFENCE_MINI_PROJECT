const mongoose = require("mongoose");

const deviceSchema = new mongoose.Schema({
  deviceId: String,
  deviceName: String
});

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["user", "family", "officer", "admin"],
      default: "user",
    },

    // ⭐ identifies which officer this user belongs to
    officerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // ⭐ multiple devices allowed
    devices: {
      type: [deviceSchema],
      default: [],
    },

    // ⭐ phone for profile
    mobileNumber: {
  type: String,
  required: true,
  unique: true
},


    // ⭐ stored for threat map
    lat: {
      type: Number,
      default: null,
    },
    long: {
      type: Number,
      default: null,
    },

    // extra profile field (optional)
    address: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
