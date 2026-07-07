import { useEffect, useState } from "react";

export default function Pomodoro() {
  const [seconds, setSeconds] = useState(1500);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (seconds === 0) {
      setRunning(false);
      alert("Pomodoro complete 🎉");
      setSeconds(1500);
    }
  }, [seconds]);

  return (
    <div className="glass">
      <p>🍅 Pomodoro</p>
      <h3>{Math.floor(seconds/60)}m {seconds%60}s</h3>
      <button onClick={() => setRunning(!running)}>
        {running ? "Pause" : "Start"}
      </button>
    </div>
  );
}
