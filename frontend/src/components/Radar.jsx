// frontend/src/components/Radar.jsx
import axios from "axios";
import React, { useEffect, useRef, useState } from 'react';
import '../styles/radar.css';

export default function Radar() {
  const audioRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const token = localStorage.getItem("token");

  // 🔹 Fake signals for now (you can capture real system info later)
  const signals = {
    firewall: "off",
    wifi: "open",
    usb: true,
    failedLogins: 2,
    antivirus: "outdated"
  };

  // 🔊 Beep while scanning
  useEffect(() => {
    if (scanning && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } else if (audioRef.current) {
      try { audioRef.current.pause(); audioRef.current.currentTime = 0; } catch(e){}
    }
    return () => {
      if (audioRef.current) { try { audioRef.current.pause(); } catch{} }
    };
  }, [scanning]);

  // 🔻 Handle scan button
  const startScan = () => {
    setResult(null);
    setScanning(true);

    axios.post(
      "/scan/run",
      { deviceName: "Laptop", signals },
      { headers: { Authorization: `Bearer ${token}` } }
    )
      .then(res => {
        setResult(res.data.result || res.data.scan);
      })
      .catch(err => console.error(err))
      .finally(() => {
        setTimeout(() => setScanning(false), 5000); // stop radar after 5s
      });
  };

  return (
    <div className="radar-wrapper">

      {/* Radar UI */}
      <div className="radar-container">
        <div className="radar">
          <div className="beam"></div>
          <div className="circle c1"></div>
          <div className="circle c2"></div>
          <div className="circle c3"></div>
          <div className="circle c4"></div>
        </div>
        {scanning
          ? <p className="scanning-text">🔍 Scanning device...</p>
          : <p className="scanning-text">System Idle</p>}
      </div>

      <audio
        ref={audioRef}
        src={"data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA="}
        loop
      />

      {/* Start Scan Button */}
      <button className="scan-btn" onClick={startScan} disabled={scanning}>
        {scanning ? "Scanning..." : "Start Scan"}
      </button>

      {/* Scan Result */}
      {result && (
        <div className="scan-result">
          <h3>Scan Result: {result.level.toUpperCase()}</h3>
          <p>Threat Score: {result.score}</p>
          <ul>
            {result.reasons?.map((r, i) => (
              <li key={i}>⚠ {r}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
