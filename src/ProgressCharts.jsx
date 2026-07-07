import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import ProgressCharts from "./ProgressCharts";

const getDateKey = (date = new Date()) => date.toDateString();

const MOTIVATION = {
  none: "Start small. One task is enough today.",
  partial: "Good. Continue calmly.",
  full: "Excellent. Discipline respected.",
  streak3: "Momentum zone.",
  streak7: "This is who you are becoming.",
};

export default function App() {
  const todayKey = getDateKey();

  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`tasks-${todayKey}`)) || [];
    } catch {
      return [];
    }
  });
  const [newTask, setNewTask] = useState("");

  const [focus, setFocus] = useState(
    localStorage.getItem(`focus-${todayKey}`) || ""
  );
  const [focusLocked, setFocusLocked] = useState(
    localStorage.getItem(`focusLocked-${todayKey}`) === "true"
  );

  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [view, setView] = useState("today");

  const dailyLog = JSON.parse(localStorage.getItem("dailyLog") || "{}");
  const completed = tasks.filter(t => t.done).length;

  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef(null);

  /* SAVE */
  useEffect(() => {
    localStorage.setItem(`tasks-${todayKey}`, JSON.stringify(tasks));
    dailyLog[todayKey] = { didStudy: completed > 0 };
    localStorage.setItem("dailyLog", JSON.stringify(dailyLog));
  }, [tasks]);

  /* TIMER */
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const streak = useMemo(() => {
    return Object.values(dailyLog).filter(d => d.didStudy).length;
  }, [dailyLog]);

  const motivationText = useMemo(() => {
    if (completed === 0) return MOTIVATION.none;
    if (completed < tasks.length) return MOTIVATION.partial;
    if (streak >= 7) return MOTIVATION.streak7;
    if (streak >= 3) return MOTIVATION.streak3;
    return MOTIVATION.full;
  }, [completed, tasks.length, streak]);

  /* 🔒 SAFE SPEECH */
  const speakMotivation = () => {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const msg = new SpeechSynthesisUtterance(motivationText);
      utteranceRef.current = msg;
      msg.onstart = () => setIsSpeaking(true);
      msg.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(msg);
    } catch {
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const dailyProgress =
    tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  return (
    <div style={{ padding: 20, color: "#fff" }}>
      <h2>Self Study Tracker</h2>

      <button onClick={() => setView("today")}>Today</button>
      <button onClick={() => setView("progress")}>Progress</button>

      {view === "today" && (
        <>
          <p>{motivationText}</p>
          <button onClick={speakMotivation}>🔊 Speak</button>
          {isSpeaking && <button onClick={stopSpeaking}>Stop</button>}

          <h3>Focus</h3>
          {!focusLocked ? (
            <>
              <input value={focus} onChange={e => setFocus(e.target.value)} />
              <button onClick={() => setFocusLocked(true)}>Lock</button>
            </>
          ) : (
            <p>{focus}</p>
          )}

          <h3>Timer</h3>
          <p>{Math.floor(seconds / 60)}m {seconds % 60}s</p>
          <button onClick={() => setRunning(!running)}>
            {running ? "Pause" : "Start"}
          </button>

          <h3>Tasks</h3>
          {tasks.map(t => (
            <div key={t.id}>
              <input
                type="checkbox"
                checked={t.done}
                onChange={() =>
                  setTasks(tasks.map(x =>
                    x.id === t.id ? { ...x, done: !x.done } : x
                  ))
                }
              />
              {t.text}
            </div>
          ))}

          <input
            value={newTask}
            onChange={e => setNewTask(e.target.value)}
          />
          <button
            onClick={() => {
              setTasks([...tasks, { id: Date.now(), text: newTask, done: false }]);
              setNewTask("");
            }}
          >
            Add
          </button>
        </>
      )}

      {view === "progress" && (
        <>
          <p>Daily Progress: {dailyProgress}%</p>
          <ProgressCharts dailyLog={dailyLog} />
        </>
      )}
    </div>
  );
}

