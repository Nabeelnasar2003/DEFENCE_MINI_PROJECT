require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
app.use(cors());
app.use(express.json());

// routes
app.use("/auth", require("./routes/auth"));
app.use("/api/scan", require("./routes/scan"));
app.use("/api/incidents", require("./routes/incidents"));
app.use("/api/threats", require("./routes/threat"));
// DB
const MONGO = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/cyberdefense";
mongoose
  .connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("Mongo connect error", err));

// ⭐ HTTP + WebSocket server
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
global.io = io;

// WebSocket connections
io.on("connection", (socket) => {
  console.log("Officer connected to WebSocket");

  socket.on("disconnect", () => {
    console.log("Officer disconnected");
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
