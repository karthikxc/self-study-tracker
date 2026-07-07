
import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import AnimatedBackground from "./AnimatedBackground";
import DoraemonWelcome from "./DoraemonWelcome";

import Pomodoro from "./Pomodoro";
import Notifications from "./Notifications";
import ExportReport from "./ExportReport";
import ProgressCharts from "./ProgressCharts";





/* ================= HELPERS ================= */
const getDateKey = (date = new Date()) => date.toDateString();
const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

/* ================= MOTIVATION ================= */
const MOTIVATION = {
  none: "Start small. One task is enough today.",
  partial: "Good. Continue calmly.",
  full: "Excellent. Discipline respected.",
  streak3: "Momentum zone.",
  streak7: "This is who you are becoming.",
};

export default function App() {
  const todayKey = getDateKey();

  // ⭐ ADD THIS BLOCK HERE (backend connection)
  useEffect(() => {

    fetch("https://study-tracker-backend-5c75.onrender.com")
    .then(res => res.text())
    .then(data => console.log("Backend says:", data))
    .catch(err => console.error(err));
    }, []);



  /* ================= WELCOME PAGE (ADDED) ================= */
  const [started, setStarted] = useState(
    localStorage.getItem(`started-${todayKey}`) === "true"
  );

  const startDay = () => {
    setStarted(true);
    localStorage.setItem(`started-${todayKey}`, "true");
  };
  /* ================= END WELCOME ADD ================= */

  const safeParse = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  };

  /* ================= CORE STATE ================= */
  const [tasks, setTasks] = useState(safeParse(`tasks-${todayKey}`, []));
  const [newTask, setNewTask] = useState("");

  const [focus, setFocus] = useState(
    localStorage.getItem(`focus-${todayKey}`) || ""
  );
  const [focusLocked, setFocusLocked] = useState(
    localStorage.getItem(`focusLocked-${todayKey}`) === "true"
  );

  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  const dailyLog = safeParse("dailyLog", {});
  const completed = tasks.filter(t => t.done).length;

  const [view, setView] = useState("today");

  /* ================= TIMETABLE ================= */
  const [timetable, setTimetable] = useState(safeParse("timetable", []));
  const [ttDay, setTtDay] = useState("Monday");
  const [ttTime, setTtTime] = useState("");
  const [ttSubject, setTtSubject] = useState("");

  /* ================= VOICE ================= */
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef(null);

  /* ================= RESET TASKS ON NEW DAY ================= */
  useEffect(() => {
    setTasks(safeParse(`tasks-${todayKey}`, []));
  }, [todayKey]);

  /* ================= RESET TIMER ON NEW DAY ================= */
  useEffect(() => {
    setSeconds(0);
    setRunning(false);
  }, [todayKey]);

  /* ================= RESTORE TIMER ================= */
  useEffect(() => {
    const savedSeconds = localStorage.getItem(`seconds-${todayKey}`);
    const savedRunning = localStorage.getItem(`running-${todayKey}`);

    if (savedSeconds) setSeconds(Number(savedSeconds));
    if (savedRunning === "true") setRunning(true);
  }, []);

  /* ================= SAVE TASKS ================= */
  useEffect(() => {
    localStorage.setItem(`tasks-${todayKey}`, JSON.stringify(tasks));

    dailyLog[todayKey] = {
      ...(dailyLog[todayKey] || {}),
      didStudy: completed > 0,
      totalTasks: tasks.length,
      completedTasks: completed,
    };

    localStorage.setItem("dailyLog", JSON.stringify(dailyLog));
  }, [tasks]);

  /* ================= SAVE TIMETABLE ================= */
  useEffect(() => {
    localStorage.setItem("timetable", JSON.stringify(timetable));
  }, [timetable]);

  /* ================= TIMER ================= */
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    localStorage.setItem(`seconds-${todayKey}`, seconds);
  }, [seconds]);

  useEffect(() => {
    localStorage.setItem(`running-${todayKey}`, running);
  }, [running]);

  /* ================= STREAK ================= */
  const streak = useMemo(() => {
    let count = 0;
    const days = Object.keys(dailyLog).sort(
      (a, b) => new Date(b) - new Date(a)
    );
    for (const d of days) {
      if (dailyLog[d]?.didStudy) count++;
      else break;
    }
    return count;
  }, [dailyLog]);

  /* ================= MOTIVATION ================= */
  const motivationText = useMemo(() => {
    if (completed === 0) return MOTIVATION.none;
    if (completed < tasks.length) return MOTIVATION.partial;
    if (streak >= 7) return MOTIVATION.streak7;
    if (streak >= 3) return MOTIVATION.streak3;
    return MOTIVATION.full;
  }, [completed, tasks.length, streak]);

  /* ================= VOICE ================= */
  const speakMotivation = () => {
    speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance(motivationText);
    utteranceRef.current = msg;
    msg.onstart = () => setIsSpeaking(true);
    msg.onend = () => setIsSpeaking(false);
    msg.onerror = () => setIsSpeaking(false);
    speechSynthesis.speak(msg);
  };

  const stopSpeaking = () => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  useEffect(() => {
    return () => speechSynthesis.cancel();
  }, []);

  /* ================= PROGRESS ================= */
  const dailyProgressPercent = useMemo(() => {
    if (tasks.length === 0) return 0;
    return Math.round((completed / tasks.length) * 100);
  }, [completed, tasks.length]);

  const last7Days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return getDateKey(d);
    });
  }, []);

  const weeklyProgress = useMemo(() => {
    let count = 0;
    last7Days.forEach(day => {
      if (dailyLog[day]?.didStudy) count++;
    });
    return count;
  }, [last7Days, dailyLog]);

  const yearlyProgress = useMemo(() => {
    const year = new Date().getFullYear();
    let count = 0;

    Object.keys(dailyLog).forEach(day => {
      const d = new Date(day);
      if (d.getFullYear() === year && dailyLog[day]?.didStudy) {
        count++;
      }
    });

    return count;
  }, [dailyLog]);

  /* ================= GOALS ================= */
  const weeklyGoal = 7;
  const weeklyGoalStatus = useMemo(
    () => weeklyProgress >= weeklyGoal,
    [weeklyProgress]
  );

  /* ================= INSIGHTS ================= */
  const bestStreak = useMemo(() => {
    let max = 0, current = 0;
    const days = Object.keys(dailyLog).sort(
      (a, b) => new Date(a) - new Date(b)
    );

    days.forEach(d => {
      if (dailyLog[d]?.didStudy) {
        current++;
        max = Math.max(max, current);
      } else {
        current = 0;
      }
    });

    return max;
  }, [dailyLog]);

  const consistencyPercent = useMemo(() => {
    const totalDays = Object.keys(dailyLog).length;
    if (totalDays === 0) return 0;
    return Math.round((yearlyProgress / totalDays) * 100);
  }, [dailyLog, yearlyProgress]);

  const trendMessage = useMemo(() => {
    if (streak >= 7) return "🔥 Strong upward discipline trend";
    if (streak >= 3) return "📈 Improving consistency";
    return "⚠️ Needs more discipline focus";
  }, [streak]);

  /* ================= TASKS ================= */
  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: newTask, done: false }]);
    setNewTask("");
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t =>
      t.id === id ? { ...t, done: !t.done } : t
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  /* ================= TIMETABLE ================= */
  const addTimetable = () => {
    if (!ttTime || !ttSubject) return;
    setTimetable([...timetable, {
      id: Date.now(),
      day: ttDay,
      time: ttTime,
      subject: ttSubject
    }]);
    setTtTime("");
    setTtSubject("");
  };

  const deleteTimetable = (id) => {
    setTimetable(timetable.filter(t => t.id !== id));
  };

  const sortedTimetable = [...timetable].sort(
    (a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day)
  );

  /* ================= UI ================= */
  return (
    <>
      {/* ================= WELCOME OVERLAY ================= */}
      {!started && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(2,6,23,0.88)",
          }}
        >
          <AnimatedBackground />
          <div className="glass" style={{ maxWidth: "420px", textAlign: "center" }}>
            <h3>Welcome Back</h3>
            <p style={{ marginTop: "10px" }}>
              Today, focus on one thing.<br />
              Discipline is built quietly.
            </p>
            <button
              style={{ marginTop: "20px", width: "100%" }}
              onClick={startDay}
            >
              Start My Day
            </button>
          </div>
        </div>
      )}

      {/* ================= MAIN APP (UNCHANGED) ================= */}
      <div id="app">
        <AnimatedBackground />

        <header>
          <h2>Self Study Tracker</h2>
        </header>

        <nav style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <button onClick={() => setView("today")}>Today</button>
          <button onClick={() => setView("progress")}>Progress</button>
          <button onClick={() => setView("timetable")}>Timetable</button>
          <button onClick={() => setView("goals")}>Goals</button>
          <button onClick={() => setView("insights")}>Insights</button>
        </nav>

        <main className="dashboard">
          {view === "today" && (
            <>
              <div className="glass">
                <p>💬 Motivation</p>
                <h3>{motivationText}</h3>
                <button onClick={speakMotivation}>🔊 Listen</button>
                {isSpeaking && <button onClick={stopSpeaking}>⏹ Stop</button>}
              </div>

              <div className="glass">
                <p>🎯 Focus</p>
                {!focusLocked ? (
                  <>
                    <input
                      value={focus}
                      onChange={e => setFocus(e.target.value)}
                    />
                    <button onClick={() => {
                      if (!focus.trim()) return;
                      setFocusLocked(true);
                      localStorage.setItem(`focus-${todayKey}`, focus);
                      localStorage.setItem(`focusLocked-${todayKey}`, "true");
                    }}>
                      Lock
                    </button>
                  </>
                ) : (
                  <>
                    <h3>{focus}</h3>
                    <button onClick={() => {
                      setFocusLocked(false);
                      localStorage.removeItem(`focusLocked-${todayKey}`);
                    }}>
                      ✏️ Edit Focus
                    </button>
                  </>
                )}
              </div>
              <div className="glass">
                <Pomodoro />

              </div>
              <Notifications streak={streak} />

              <div className="glass">
                <p>⏱ Timer</p>
                <h3>{Math.floor(seconds / 60)}m {seconds % 60}s</h3>
                <button onClick={() => setRunning(!running)}>
                  {running ? "Pause" : "Start"}
                </button>
              </div>

              <div className="glass">
                <p>📝 Tasks</p>
                {tasks.map(task => (
                  <div key={task.id} style={{ display: "flex", gap: "10px" }}>
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => toggleTask(task.id)}
                    />
                    <span style={{ flex: 1 }}>{task.text}</span>
                    <button onClick={() => deleteTask(task.id)}>❌</button>
                  </div>
                ))}
                <input
                  value={newTask}
                  onChange={e => setNewTask(e.target.value)}
                  placeholder="Add task"
                />
                <button onClick={addTask}>Add</button>
              </div>
            </>
          )}

          {view === "progress" && (
            <>
              <div className="glass">
                <p>📊 Daily Progress</p>
                <h3>{dailyProgressPercent}%</h3>
                <p>{completed} / {tasks.length} tasks</p>
              </div>

              <div className="glass">
                <p>📅 Weekly Progress</p>
                <h3>{weeklyProgress} / 7 days</h3>
              </div>

              <div className="glass">
                <p>📆 Yearly Progress</p>
                <h3>{yearlyProgress} days</h3>
              </div>

              <div className="glass">
                <ProgressCharts dailyLog={dailyLog} />
            
            </div>
            </>
            )}

          {view === "timetable" && (
            <>
              <div className="glass">
                <p>➕ Add Timetable</p>
                <select value={ttDay} onChange={e => setTtDay(e.target.value)}>
                  {DAYS.map(d => <option key={d}>{d}</option>)}
                </select>
                <input
                  value={ttTime}
                  onChange={e => setTtTime(e.target.value)}
                  placeholder="Time (6:00 - 7:00)"
                />
                <input
                  value={ttSubject}
                  onChange={e => setTtSubject(e.target.value)}
                  placeholder="Subject"
                />
                <button onClick={addTimetable}>Add</button>
              </div>

              <div className="glass">
                <p>📅 Weekly Timetable</p>
                {sortedTimetable.map(t => (
                  <div key={t.id} style={{ display: "flex", gap: "10px" }}>
                    <span style={{ flex: 1 }}>
                      <b>{t.day}</b> — {t.time} — {t.subject}
                    </span>
                    <button onClick={() => deleteTimetable(t.id)}>❌</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {view === "goals" && (
            <div className="glass">
              <h3>🎯 Weekly Goal</h3>
              <p>Target: Study every day (7 / 7)</p>
              <p>Completed: {weeklyProgress} / 7 days</p>
              <h3>Status: {weeklyGoalStatus ? "✅ Achieved" : "❌ Not Achieved"}</h3>
            </div>
          )}

          {view === "insights" && (
            <div className="glass">
              <h3>📊 Insights</h3>
              <p>🔥 Current Streak: {streak} days</p>
              <p>🏆 Best Streak Ever: {bestStreak} days</p>
              <p>📅 Year Consistency: {consistencyPercent}%</p>
              <h3>{trendMessage}</h3>

              <hr />
              <ExportReport dailyLog={dailyLog} />
            </div>
          )}
        </main>
      </div>
    </>
  );
}