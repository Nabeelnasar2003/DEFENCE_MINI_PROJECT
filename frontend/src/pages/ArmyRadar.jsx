import { useEffect, useRef } from "react";

export default function ArmyRadar({ dots = [] }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const size = canvas.width;
    const center = size / 2;
    let angle = 0;

    function draw() {
      ctx.clearRect(0, 0, size, size);

      ctx.fillStyle = "#021014";
      ctx.fillRect(0, 0, size, size);

      ctx.strokeStyle = "#0aff5c";
      ctx.lineWidth = 2;

      for (let r = 60; r <= 250; r += 60) {
        ctx.beginPath();
        ctx.arc(center, center, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.moveTo(center, 0);
      ctx.lineTo(center, size);
      ctx.moveTo(0, center);
      ctx.lineTo(size, center);
      ctx.stroke();

      const sweepAngle = angle + Math.PI / 6;
      const gradient = ctx.createRadialGradient(center, center, 0, center, center, 260);
      gradient.addColorStop(0, "rgba(0,255,60,0.25)");
      gradient.addColorStop(1, "rgba(0,255,60,0)");
      ctx.fillStyle = gradient;

      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, 260, angle, sweepAngle);
      ctx.closePath();
      ctx.fill();

      angle += 0.03;

      // ---- FIXED DOT COLOR + TYPE SAFETY ----
      dots.forEach(dot => {
        const x = center + dot.x * 240;
        const y = center + dot.y * 240;

        // SAFE severity conversion
        let sev = dot.severity;
        if (!sev) sev = "low";
        if (typeof sev !== "string")
          sev = sev >= 70 ? "high" : sev >= 40 ? "medium" : "low";

        sev = sev.toLowerCase();

        const color =
          sev === "high" ? "#ff4040" :
          sev === "medium" ? "#ffd83d" :
          "#2bff85";

        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = color;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      requestAnimationFrame(draw);
    }

    draw();
  }, [dots]);

  return (
    <canvas
      ref={canvasRef}
      width={520}
      height={520}
      style={{
        background: "#021014",
        border: "2px solid #0aff5c",
        borderRadius: "50%",
        boxShadow: "0 0 25px #00ff66",
      }}
    />
  );
}
