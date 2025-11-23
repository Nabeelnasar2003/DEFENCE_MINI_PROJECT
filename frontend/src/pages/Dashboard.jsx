import React from "react";
import Radar from "./Radar";
import IncidentLog from "./IncidentLog";
import SeverityChart from "./SeverityChart";
import StatusChart from "./StatusChart";
import MonthlyTrend from "./MonthlyTrend";

export default function Dashboard() {
  return (
    <div style={{ padding: "20px", color: "white" }}>

      {/* HEADER */}
      <h2>🛰 Defence Command Console — Analyst</h2>
      <p style={{ color: "#32cd32", marginTop: "-5px" }}>🟢 System Status: ONLINE</p>

      {/* INCIDENT LOG MOVED TO TOP */}
      <div style={{ marginTop: "10px", marginBottom: "30px" }}>
        <IncidentLog />
      </div>

      {/* MAIN FLEX AREA */}
      <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>

        {/* LEFT SIDE — CHARTS */}
        <div style={{ width: "65%" }}>
          <SeverityChart />
          <div style={{ marginTop: "20px" }}>
            <StatusChart />
          </div>
          <div style={{ marginTop: "20px" }}>
            <MonthlyTrend />
          </div>
        </div>

        {/* RIGHT SIDE — RADAR */}
        <div style={{ width: "32%", display: "flex", justifyContent: "center" }}>
          <Radar />
        </div>
      </div>
    </div>
  );
}
