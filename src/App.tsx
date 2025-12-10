import React, { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

// --- Supabase client ---
const SUPABASE_URL = "https://tmymzqjiilrmrzfrsfqq.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_YPvmtShDPmK4jivULrZlZg_SwGcde5H";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- Login Component ---
function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async () => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) setError(error.message);
    else onLogin();
  };

  const handleSignup = async () => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    if (error) setError(error.message);
    else alert("Check your email to confirm your account!");
  };

  return (
    <div
      style={{
        padding: 40,
        maxWidth: 350,
        margin: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 15,
        background: "#f5f3ee",
        borderRadius: 15,
      }}
    >
      <h1 style={{ fontSize: 28, fontWeight: "bold", color: "#0d1a2e" }}>
        Login / Sign Up
      </h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ padding: 10, borderRadius: 10, border: "1px solid #ccc" }}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ padding: 10, borderRadius: 10, border: "1px solid #ccc" }}
      />
      <button
        onClick={handleLogin}
        style={{
          padding: 10,
          borderRadius: 10,
          background: "#0d1a2e",
          color: "white",
          fontWeight: "bold",
        }}
      >
        Login
      </button>
      <button
        onClick={handleSignup}
        style={{
          padding: 10,
          borderRadius: 10,
          background: "#0d1a2e",
          color: "white",
          fontWeight: "bold",
        }}
      >
        Sign Up
      </button>
    </div>
  );
}

// --- Main App ---
export default function App() {
  const [user, setUser] = useState<any>(null);

  // --- GPA ---
  const [grades, setGrades] = useState<number[]>([]);
  const [newGrade, setNewGrade] = useState("");

  const addGrade = () => {
    if (!newGrade) return;
    setGrades([...grades, Number(newGrade)]);
    setNewGrade("");
  };

  const avg = grades.length
    ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(2)
    : null;

  // --- TASKS ---
  const [taskName, setTaskName] = useState("");
  const [taskDate, setTaskDate] = useState("");
  const [tasks, setTasks] = useState<
    { id?: number; name: string; date: string; done: boolean }[]
  >([]);

  const fetchTasks = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("due_date", { ascending: true });
    if (!error && data) {
      setTasks(
        data.map((t: any) => ({
          id: t.id,
          name: t.name,
          date: t.due_date,
          done: t.done,
        }))
      );
    }
  };

  const addTask = async () => {
    if (!taskName || !taskDate || !user) return;
    const { data, error } = await supabase.from("tasks").insert([
      {
        user_id: user.id,
        name: taskName,
        due_date: taskDate,
        done: false,
      },
    ]);
    if (!error) {
      fetchTasks();
      setTaskName("");
      setTaskDate("");
    }
  };

  const toggleTask = async (task: any) => {
    if (!task.id) return;
    const { error } = await supabase
      .from("tasks")
      .update({ done: !task.done })
      .eq("id", task.id);
    if (!error) fetchTasks();
  };

  // --- WEIGHTED ---
  const [grade, setGrade] = useState("");
  const [weight, setWeight] = useState("");
  const [weightedItems, setWeightedItems] = useState<
    { grade: number; weight: number }[]
  >([]);
  const [weightedResult, setWeightedResult] = useState<string | null>(null);

  const addWeighted = () => {
    if (!grade || !weight) return;
    setWeightedItems([
      ...weightedItems,
      { grade: Number(grade), weight: Number(weight) },
    ]);
    setGrade("");
    setWeight("");
  };

  const calculateWeighted = () => {
    let total = 0;
    weightedItems.forEach((i) => {
      total += (i.grade * i.weight) / 100;
    });
    setWeightedResult(total.toFixed(2));
  };

  // --- Check user login ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );
    fetchTasks();
    return () => listener.subscription.unsubscribe();
  }, [user]);

  if (!user) return <Login onLogin={() => {}} />;

  return (
    <div style={{ padding: 20, background: "#f5f3ee", minHeight: "100vh" }}>
      <h1 style={{ fontSize: 32, fontWeight: "bold", color: "#0d1a2e" }}>
        Tools For Students
      </h1>

      {/* GPA */}
      <section style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: 24, fontWeight: "bold", color: "#0d1a2e" }}>
          GPA Calculator
        </h2>
        <div style={{ display: "flex", gap: 10, marginTop: 10, maxWidth: 300 }}>
          <input
            placeholder="Add grade"
            value={newGrade}
            onChange={(e) => setNewGrade(e.target.value)}
            style={{
              padding: 10,
              borderRadius: 10,
              border: "1px solid #ccc",
              flex: 1,
            }}
          />
          <button
            onClick={addGrade}
            style={{
              padding: 10,
              borderRadius: 10,
              background: "#0d1a2e",
              color: "white",
            }}
          >
            +
          </button>
        </div>
        {avg && <p style={{ marginTop: 10, fontSize: 18 }}>GPA: {avg}</p>}
      </section>

      {/* TASKS */}
      <section style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: 24, fontWeight: "bold", color: "#0d1a2e" }}>
          Task Manager
        </h2>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            maxWidth: 300,
            marginTop: 10,
          }}
        >
          <input
            placeholder="Task name"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            style={{ padding: 10, borderRadius: 10, border: "1px solid #ccc" }}
          />
          <input
            type="date"
            value={taskDate}
            onChange={(e) => setTaskDate(e.target.value)}
            style={{ padding: 10, borderRadius: 10, border: "1px solid #ccc" }}
          />
          <button
            onClick={addTask}
            style={{
              padding: 10,
              borderRadius: 10,
              background: "#0d1a2e",
              color: "white",
            }}
          >
            Add Task
          </button>
        </div>
        <ul style={{ marginTop: 20, padding: 0 }}>
          {tasks.map((t, i) => (
            <li
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: 10,
                border: "1px solid #ccc",
                borderRadius: 10,
                background: "white",
                marginBottom: 10,
                listStyle: "none",
              }}
            >
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => toggleTask(t)}
              />
              <span
                style={{
                  textDecoration: t.done ? "line-through" : "none",
                  opacity: t.done ? 0.5 : 1,
                }}
              >
                {t.name} — <strong>{t.date}</strong>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* WEIGHTED */}
      <section style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: 24, fontWeight: "bold", color: "#0d1a2e" }}>
          Weighted Grade Calculator
        </h2>
        <div style={{ display: "flex", gap: 10, maxWidth: 400, marginTop: 10 }}>
          <input
            placeholder="Grade"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            style={{
              flex: 1,
              padding: 10,
              borderRadius: 10,
              border: "1px solid #ccc",
            }}
          />
          <input
            placeholder="Weight %"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            style={{
              flex: 1,
              padding: 10,
              borderRadius: 10,
              border: "1px solid #ccc",
            }}
          />
          <button
            onClick={addWeighted}
            style={{
              padding: 10,
              borderRadius: 10,
              background: "#0d1a2e",
              color: "white",
            }}
          >
            +
          </button>
        </div>

        <ul style={{ marginTop: 20, padding: 0 }}>
          {weightedItems.map((w, i) => (
            <li
              key={i}
              style={{
                padding: 10,
                border: "1px solid #ccc",
                borderRadius: 10,
                background: "white",
                marginBottom: 10,
                listStyle: "none",
              }}
            >
              {w.grade}% × {w.weight}%
            </li>
          ))}
        </ul>

        <button
          onClick={calculateWeighted}
          style={{
            padding: 10,
            borderRadius: 10,
            background: "#0d1a2e",
            color: "white",
          }}
        >
          Calculate
        </button>

        {weightedResult && (
          <p style={{ marginTop: 10, fontSize: 18 }}>
            Weighted Average: {weightedResult}
          </p>
        )}
      </section>
    </div>
  );
}
