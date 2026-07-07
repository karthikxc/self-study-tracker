import { useEffect, useRef } from "react";

export default function DoraemonWelcome({ onStart }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    window.onresize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };

    let t = 0;

    function drawFace(x, y, s) {
      // head
      ctx.fillStyle = "#1e90ff";
      ctx.beginPath();
      ctx.arc(x, y, s, 0, Math.PI * 2);
      ctx.fill();

      // face white
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.arc(x, y + s * 0.1, s * 0.75, 0, Math.PI * 2);
      ctx.fill();

      // nose
      ctx.fillStyle = "#2eadc1ff";
      ctx.beginPath();
      ctx.arc(x, y - s * 0.1, s * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }

    function animate() {
      ctx.clearRect(0, 0, w, h);

      // background
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#020617");
      bg.addColorStop(1, "#1e90ff");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // floating motion
      const floatY = Math.sin(t) * 10;
      drawFace(w / 2, h / 2 - 40 + floatY, 90);

      t += 0.02;
      requestAnimationFrame(animate);
    }

    animate();
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "#e5f0ff",
        textAlign: "center",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ position: "absolute", inset: 0, zIndex: -1 }}
      />

      <h2 style={{ marginBottom: "10px" }}>Welcome Back</h2>
      <p style={{ maxWidth: "320px", opacity: 0.9 }}>
        Today, let’s focus calmly.  
        Small steps make big progress.
      </p>

      <button
        onClick={onStart}
        style={{
          marginTop: "20px",
          padding: "10px 18px",
          borderRadius: "12px",
          border: "none",
          background: "linear-gradient(135deg,#38bdf8,#1e90ff)",
          color: "white",
          fontSize: "15px",
          cursor: "pointer",
        }}
      >
        Start My Day 🚀
      </button>
    </div>
  );
}
