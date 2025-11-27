import React, { useState, useEffect } from "react";
import axios from "axios";

const FamilyDashboard = () => {
  const token = localStorage.getItem("token");

  const [deviceStatus, setDeviceStatus] = useState("NO DATA");
  const [lastScan, setLastScan] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [tip, setTip] = useState("Scan data unavailable. Ask the officer to run a scan.");

  // ========== Army Security Scan Overlay State ==========
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanLogs, setScanLogs] = useState([]);

  const militaryLogs = [
    "🔍 Initiating military-grade security scan…",
    "🛰 Scanning wireless & LTE networks…",
    "📡 Monitoring device communication channels…",
    "🧬 Checking system integrity for tampering…",
    "🛡 Validating endpoint security shields…",
    "🗺 Tracking geolocation safety status…",
    "☑ Finalizing encrypted security report…"
  ];

  const [userDetails, setUserDetails] = useState(null);
  const [openProfile, setOpenProfile] = useState(false);

  // ================= USER FETCH =================
  const fetchUser = () => {
    axios
      .get("http://localhost:5000/auth/profile", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(res => {
        if (res.data.status === "success") setUserDetails(res.data.user);
      })
      .catch(err => console.log("USER ERROR >>>", err));
  };

  // ================= FAMILY DASHBOARD DATA =================
  const fetchDashboard = () => {
    axios
      .get("http://localhost:5000/api/scan/history/last", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(res => {
        const scan = res.data;
        setLastScan(scan);
        setDeviceStatus(scan?.risk?.toUpperCase() || "NO DATA");
        setAlerts(scan?.details || []);
        setTip(scan?.tip || tip);
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchUser();
    fetchDashboard();
  }, []);

  // ================= RUN SECURITY SCAN (ARMY STYLE) =================
  const scanDevice = () => {
    setScanning(true);
    setScanLogs([]);
    setScanProgress(0);

    let step = 0;
    const interval = setInterval(() => {
      setScanProgress(Math.round(((step + 1) / militaryLogs.length) * 100));
      setScanLogs(prev => [...prev, militaryLogs[step]]);
      step++;

      if (step === militaryLogs.length) {
        clearInterval(interval);

        axios.post(
          "http://localhost:5000/api/scan/run",
          {
            deviceName: "Home Laptop",
            signals: {
              firewall: "off",
              wifi: "open",
              usb: true,
              failedLogins: 2,
              antivirus: "outdated"
            }
          },
          { headers: { Authorization: `Bearer ${token}` } }
        )
        .then(() => {
          fetchDashboard();
        })
        .finally(() => {
          setTimeout(() => setScanning(false), 900);
        });
      }
    }, 750);
  };

  // ================= LOGOUT =================
  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <div className="family-dashboard-container">

      {/* 🟢 Top Right Profile + Logout Bar */}
      <div style={{
        position: "absolute",
        top: 25,
        right: 40,
        display: "flex",
        alignItems: "center",
        gap: "14px",
        zIndex: 2
      }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            background: "#072d1b",
            padding: "8px 16px",
            borderRadius: "30px",
            border: "2px solid #1aff9c",
            cursor: "pointer",
          }}
          onClick={() => setOpenProfile(true)}
        >
          <div style={{
            width: "35px",
            height: "35px",
            borderRadius: "50%",
            background: "#1aff9c",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "bold",
            color: "#072d1b"
          }}>
            {userDetails?.fullName?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <span style={{ fontWeight: "600", color: "#d7ffe9" }}>
            {userDetails?.fullName || "User"}
          </span>
        </div>

        <button
          onClick={logout}
          style={{
            padding: "9px 22px",
            background: "#ff4b4b",
            border: "none",
            borderRadius: "25px",
            color: "white",
            fontSize: "15px",
            fontWeight: "600",
            cursor: "pointer"
          }}
        >
          Logout
        </button>
      </div>

      <h1 className="dashboard-title">👨‍👩‍👧 Dashboard</h1>

      {/* ================= GRID ================= */}
      <div className="card-grid">
        {/* DEVICE STATUS */}
        <div className="card">
          <h2>Device Security Status</h2>
          <div className="data-text">{deviceStatus}</div>
          <button className="scan-btn" onClick={scanDevice}>
            🛡 Run Security Scan
          </button>
        </div>

        {/* LAST SCAN */}
        <div className="card">
          <h2>Last Scan Summary</h2>
          {lastScan ? (
            <>
              <p><strong>Date:</strong> {new Date(lastScan.createdAt).toLocaleString()}</p>
              <p><strong>Risk:</strong> {lastScan.risk}</p>
            </>
          ) : (
            <p>No scan record available.</p>
          )}
        </div>

        {/* ALERTS CENTER */}
        <div className="card highlight-card">
          <h2>🚨 Family Alerts Center</h2>
          {alerts.length > 0 ? (
            alerts.map((a, i) => <p key={i} className="alert-item">• {a}</p>)
          ) : (
            <p>No alerts available.</p>
          )}
        </div>

        {/* AWARENESS TIP */}
        <div className="card">
          <h2>📌 Awareness Tip</h2>
          <p>{tip}</p>
        </div>
      </div>

      {/* ================= USER PROFILE MODAL ================= */}
      {openProfile && (
        <div className="profile-modal">
          <div className="profile-box">
            <h2>👤 User Details</h2>
            <p><strong>Name:</strong> {userDetails?.fullName}</p>
            <p><strong>Email:</strong> {userDetails?.email}</p>
            <p><strong>Phone:</strong> {userDetails?.mobileNumber}</p>
            <p><strong>Address:</strong> {userDetails?.address}</p>

            <button className="close-btn" onClick={() => setOpenProfile(false)}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* ================= ARMY SECURITY SCAN OVERLAY ================= */}
      {scanning && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          background: "rgba(0, 0, 0, 0.92)",
          backdropFilter: "blur(5px)",
          color: "#00ff7b",
          fontFamily: "monospace",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 5000,
          padding: "20px"
        }}>
          <h2 style={{ marginBottom: "20px" }}>🪖 MILITARY SECURITY SCAN IN PROGRESS</h2>

          <div style={{
            width: "60%",
            height: "5px",
            background: "#17402b",
            borderRadius: "6px",
            overflow: "hidden",
            marginBottom: "20px"
          }}>
            <div
              style={{
                height: "100%",
                width: `${scanProgress}%`,
                background: "#00ff7b",
                transition: "0.4s"
              }}
            ></div>
          </div>

          <div style={{
            width: "60%",
            maxHeight: "45vh",
            overflowY: "auto",
            border: "1px solid #00ff7b",
            padding: "15px",
            borderRadius: "8px",
          }}>
            {scanLogs.map((log, idx) => (
              <div key={idx} style={{ marginBottom: "6px" }}>{log}</div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default FamilyDashboard;
