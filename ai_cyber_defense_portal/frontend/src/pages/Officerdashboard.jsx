// frontend/src/pages/OfficerDashboard.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import Swal from "sweetalert2";

const API = "http://localhost:5000";
const socket = io(API);

export default function OfficerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [timeSeries, setTimeSeries] = useState([]);
  const [threats, setThreats] = useState([]);

  const [safeCount, setSafeCount] = useState(0);
  const [mediumCount, setMediumCount] = useState(0);
  const [criticalCount, setCriticalCount] = useState(0);

  const token = localStorage.getItem("token");

  const playSiren = () => {
    const audio = new Audio("/siren.mp3");
    audio.play().catch(() => {});
  };

  useEffect(() => {
    if (!token) navigate("/login");

    async function loadProfile() {
      try {
        const res = await axios.get(`${API}/auth/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.data?.user || res.data.user.role?.toLowerCase() !== "officer")
          return logout();
        setUser(res.data.user);
      } catch {
        logout();
      }
    }
    loadProfile();
  }, [navigate, token]);

  // Load threats initially
  useEffect(() => {
    async function loadThreats() {
      try {
        const r = await axios.get(`${API}/threats/all`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setThreats(r.data);
        updateCounts(r.data);
        updateGraph(r.data);
      } catch {}
    }
    loadThreats();
  }, [token]);

  // real-time websocket update
  useEffect(() => {
    socket.on("newThreat", (data) => {
      setThreats((prev) => [data, ...prev]);
      updateCounts([data, ...threats]);
      updateGraph([data, ...threats]);

      if (data.risk === "critical") {
        playSiren();
        Swal.fire({
          title: "🚨 CRITICAL THREAT DETECTED",
          html: `<b>${data.userName}</b><br>${data.details}`,
          icon: "error",
          background: "#1b1b1b",
          color: "#ff6b6b",
          timer: 6000,
          showConfirmButton: false,
        });
      }
    });
  }, [threats]);

  function updateCounts(list) {
    setSafeCount(list.filter((t) => t.risk === "safe").length);
    setMediumCount(list.filter((t) => t.risk === "medium" || t.risk === "warning").length);
    setCriticalCount(list.filter((t) => t.risk === "critical").length);
  }

  function updateGraph(list) {
    const byDate = {};
    list.forEach((i) => {
      const d = new Date(i.createdAt).toLocaleDateString();
      byDate[d] = (byDate[d] || 0) + 1;
    });

    setTimeSeries(
      Object.keys(byDate)
        .slice(-10)
        .map((k) => ({ date: k, count: byDate[k] }))
    );
  }

  function logout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  const markerIcon = (risk) =>
    new L.Icon({
      iconUrl:
        risk === "critical"
          ? "https://cdn-icons-png.flaticon.com/512/484/484613.png"
          : risk === "medium" || risk === "warning"
          ? "https://cdn-icons-png.flaticon.com/512/684/684908.png"
          : "https://cdn-icons-png.flaticon.com/512/992/992700.png",
      iconSize: [32, 32],
    });

  if (!user) return <p style={{ padding: 20 }}>Loading Dashboard...</p>;

  return (
    <div
      style={{
        padding: 30,
        minHeight: "100vh",
        background: "#010e17",
        color: "#eafff0",
        fontFamily: "Poppins, sans-serif",
      }}
    >
      {/* TOP BAR */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 25,
        }}
      >
        <h2 style={{ color: "#4be287", fontWeight: 600 }}>
          👋 Welcome, {user.fullName}
        </h2>

        <button
          onClick={logout}
          style={{
            background: "#e63946",
            border: "none",
            borderRadius: 6,
            padding: "10px 17px",
            color: "white",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Logout
        </button>
      </div>

      {/* METRIC GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 18,
        }}
      >
        {[
          { label: "Total Scans", value: timeSeries.reduce((a, b) => a + b.count, 0) },
          { label: "Safe Scans", value: safeCount, color: "#4be287" },
          { label: "Medium Risks", value: mediumCount, color: "#f7c22a" },
          { label: "Critical Alerts", value: criticalCount, color: "#ff4b4b" },
        ].map((card, i) => (
          <div
            key={i}
            style={{
              background: "rgba(0, 255, 140, 0.04)",
              border: "1px solid #123225",
              borderRadius: 10,
              padding: 25,
              textAlign: "center",
            }}
          >
            <h4 style={{ opacity: 0.8 }}>{card.label}</h4>
            <h1 style={{ color: card.color || "#fff", marginTop: 10 }}>{card.value}</h1>
          </div>
        ))}
      </div>

      {/* BODY GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: 25,
          marginTop: 30,
        }}
      >
        {/* GRAPH */}
        <div>
          <div
            style={{
              background: "rgba(255,255,255,0.04)",
              padding: 20,
              borderRadius: 10,
              border: "1px solid #0d2838",
            }}
          >
            <h4 style={{ marginBottom: 10 }}>📈 Threats Over Time</h4>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={timeSeries}>
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#49ffac" fill="#113622" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* CRITICAL THREATS */}
          <div
            style={{
              marginTop: 22,
              background: "rgba(255,255,255,0.04)",
              padding: 20,
              borderRadius: 10,
              border: "1px solid #0d2838",
            }}
          >
            <h4>🚨 Critical Threats</h4>
            <table style={{ width: "100%", marginTop: 10 }}>
              <thead>
                <tr style={{ opacity: 0.7 }}>
                  <th>User</th>
                  <th>Details</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {threats
                  .filter((t) => t.risk === "critical")
                  .map((i, idx) => (
                    <tr key={idx}>
                      <td>{i.userName}</td>
                      <td>{i.details}</td>
                      <td>{new Date(i.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                {criticalCount === 0 && (
                  <tr>
                    <td colSpan="3" style={{ textAlign: "center", opacity: 0.6 }}>
                      No critical threats
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* MAP */}
        <div>
          <div
            style={{
              background: "rgba(255,255,255,0.04)",
              padding: 15,
              borderRadius: 10,
              border: "1px solid #0d2838",
            }}
          >
            <h4>🗺 Live Threat Map</h4>
            <div style={{ height: 250, marginTop: 10, borderRadius: 10, overflow: "hidden" }}>
              <MapContainer
                center={[20, 78]}
                zoom={4}
                scrollWheelZoom
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {threats.map((t, i) =>
                  t.lat && t.long ? (
                    <Marker
                      key={i}
                      position={[t.lat, t.long]}
                      icon={markerIcon(t.risk)}
                    >
                      <Popup>
                        <b>{t.userName}</b> — {t.risk.toUpperCase()}
                        <br />
                        {t.details}
                      </Popup>
                    </Marker>
                  ) : null
                )}
              </MapContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
