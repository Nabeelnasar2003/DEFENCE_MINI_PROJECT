import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  PieChart, Pie, Cell,
  BarChart, Bar,
  LineChart, Line,
  XAxis, YAxis, Tooltip, Legend, CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import alertSound from "../army_alert_alarm.mp3";
import ArmyRadar from "./ArmyRadar";
import "../styles/dashboard.css";
import "../styles/radar.css";

function AnalystDashboard() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [incidents, setIncidents] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const previousCount = useRef(0);
  const [alertBlink, setAlertBlink] = useState(false);
  const audioRef = useRef(null);
  const [radarDots, setRadarDots] = useState([]);

  useEffect(() => {
    audioRef.current = new Audio(alertSound);
    audioRef.current.muted = true;
  }, []);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser || storedUser.role !== "analyst") {
      navigate("/login");
      return;
    }
    setUsername(storedUser.fullName);
    fetchIncidents();
    const interval = setInterval(fetchIncidents, 6000);
    return () => clearInterval(interval);
  }, [navigate]);

  const fetchIncidents = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/incidents", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      if (res.data.length > previousCount.current) {
        audioRef.current.muted = false;
        audioRef.current.play().catch(() => {});
        setAlertBlink(true);
        setTimeout(() => setAlertBlink(false), 6000);

        const lastIncident = res.data[res.data.length - 1];
        setRadarDots(prev => [
          ...prev,
          { x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, severity: lastIncident.severity }
        ]);
        setTimeout(() => setRadarDots(prev => prev.slice(1)), 3500);
      }

      previousCount.current = res.data.length;
      setIncidents(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleDeleteIncident = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/incidents/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setIncidents((prev) => prev.filter((i) => i._id !== id));
    } catch (err) {
      console.log(err);
    }
  };

  const getSeverityBadge = (sev) => {
    const level = typeof sev === "string" ? sev.toLowerCase() :
      sev >= 70 ? "high" : sev >= 40 ? "medium" : "low";
    return level;
  };

  const severityData = ["Low", "Medium", "High"].map(sev => ({
    name: sev,
    value: incidents.filter(i => getSeverityBadge(i.severity) === sev.toLowerCase()).length,
  }));

  const statusData = ["Open", "In Progress", "Resolved"].map(st => ({
    name: st,
    value: incidents.filter(i => i.status === st).length,
  }));

  const trendArray = Object.entries(
    incidents.reduce((acc, inc) => {
      const month = new Date(inc.createdAt).toLocaleString("default", { month: "short" });
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {})
  ).map(([month, count]) => ({ month, count }));

  const colors = ["#00ff87", "#ffcc00", "#ff4444"];

  return (
    <div className="relative min-h-screen bg-[#021118] text-white px-12 py-6 overflow-x-hidden tracking-wide">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-[26px] font-bold text-green-400">Welcome, {username}</h2>
        <button
          onClick={logout}
          className="px-4 py-2 bg-red-700 hover:bg-red-800 rounded-md font-bold"
        >
          Logout
        </button>
      </div>

      {/* TITLE */}
      <div className="pb-6 border-b border-green-700 mb-6">
        <h1 className="text-4xl font-extrabold text-green-400 uppercase">
          🛰 Defence Command Console — Analyst
        </h1>
        <p className="mt-1 text-green-400 tracking-widest font-semibold">
          🟢 SYSTEM STATUS: ACTIVE | SECURITY GRID ONLINE
        </p>
        {alertBlink && (
          <div className="blink-alert text-red-500 font-extrabold text-2xl mt-2 tracking-widest">
            ⚠ THREAT DETECTED — NEW INCIDENT RECEIVED ⚠
          </div>
        )}
      </div>

      {/* RADAR */}
      <div className="fixed left-1/2 top-[145px] -translate-x-1/2 z-50 pointer-events-none" style={{ width: "430px" }}>
        <ArmyRadar dots={radarDots} />
      </div>

      {/* CONTENT */}
      <div className="flex flex-col gap-10 pb-20">

        {/* INCIDENT LOG TABLE */}
        <div className="panel">
          <h3 className="panel-title">📄 Incident Report Log</h3>

          {incidents.length === 0 ? (
            <p className="text-gray-400 text-lg pl-4 pb-4">🟢 No incidents currently detected.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="incident-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Title</th>
                    <th>Severity</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>User</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
  {incidents.map((inc, i) => (
    <tr key={inc._id} onClick={() => setSelectedIncident(inc)}>
      <td>{i + 1}</td>
      <td>{inc.title}</td>
      <td>
        <span
          className={`severity-badge ${
            getSeverityBadge(inc.severity) === "high"
              ? "severity-high"
              : getSeverityBadge(inc.severity) === "medium"
              ? "severity-medium"
              : "severity-safe"
          }`}
        >
          {getSeverityBadge(inc.severity).toUpperCase()}
        </span>
      </td>
      <td>{inc.status || "Open"}</td>
      <td>{new Date(inc.createdAt).toLocaleString()}</td>
      <td>{inc.reporterEmail}</td>
      <td>
        <button
          className="delete-btn"
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteIncident(inc._id);
          }}
        >
          ❌ Delete
        </button>
      </td>
    </tr>
  ))}
</tbody>

              </table>
            </div>
          )}
        </div>

        {/* CHARTS */}
        <div className="panel">
          <h3 className="panel-title">Severity Breakdown</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={severityData} dataKey="value" outerRadius={55}>
                {severityData.map((_, i) => <Cell key={i} fill={colors[i]} />)}
              </Pie>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="panel">
          <h3 className="panel-title">Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={statusData}>
              <CartesianGrid stroke="#254657" />
              <XAxis dataKey="name" /><YAxis /><Tooltip /><Legend />
              <Bar dataKey="value" fill="#00ff87" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="panel mb-10">
          <h3 className="panel-title">Monthly Incident Trend</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={trendArray}>
              <CartesianGrid stroke="#254657" />
              <XAxis dataKey="month" /><YAxis /><Tooltip /><Legend />
              <Line type="monotone" dataKey="count" stroke="#ff4444" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* MODAL */}
      {selectedIncident && (
        <div className="modal">
          <div className="modal-content">
            <h2 className="text-2xl font-bold text-green-300 mb-3">INCIDENT DETAILS</h2>

            <p><b>Title:</b> {`Threat: ${selectedIncident.severity >= 70 ? "CRITICAL" : selectedIncident.severity >= 50 ? "HIGH" : selectedIncident.severity >= 30 ? "MEDIUM" : "LOW"} detected`}</p>

            <p><b>Description:</b> {
              selectedIncident.severity >= 70 ? "⚠ ALERT: Suspicious network activity detected. Immediate action required." :
              selectedIncident.severity >= 50 ? "⚠ WARNING: Unauthorized access attempt detected. Investigate immediately." :
              selectedIncident.severity >= 30 ? "⚠ NOTICE: Multiple failed login attempts detected. Monitor closely." :
              "⚠ INFO: Minor irregular traffic detected. No immediate action needed."
            }</p>

            <p><b>Severity:</b> {selectedIncident.severity}</p>

            <p><b>Status:</b> {
              selectedIncident.severity >= 70 ? "Open" :
              selectedIncident.severity >= 50 ? "Open" :
              selectedIncident.severity >= 30 ? "In Progress" :
              "Resolved"
            }</p>

            <p><b>Date:</b> {new Date(selectedIncident.createdAt).toLocaleString()}</p>

            <button onClick={() => setSelectedIncident(null)} className="close-modal-btn">
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default AnalystDashboard;
