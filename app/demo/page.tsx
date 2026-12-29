"use client";

import { useEffect, useMemo, useState } from "react";
import "../track.css";

type Status = "todo" | "progress" | "done";
type Priority = "Low" | "Medium" | "High";

type Task = {
  id: string;
  title: string;
  project: string;
  status: Status;
  priority: Priority;
  due: string;
};

const COLUMNS: { id: Status; title: string }[] = [
  { id: "todo", title: "To Do" },
  { id: "progress", title: "In Progress" },
  { id: "done", title: "Done" },
];

const SAMPLE_TASKS: Task[] = [
  { id: "1", title: "Design homepage", project: "Portfolio", status: "todo", priority: "High", due: "2027-01-05" },
  { id: "2", title: "Plan social media content", project: "Marketing", status: "todo", priority: "Medium", due: "2027-01-07" },
  { id: "3", title: "Build task dashboard", project: "Track", status: "progress", priority: "High", due: "2027-01-03" },
  { id: "4", title: "Review project tasks", project: "Track", status: "progress", priority: "Medium", due: "2027-01-04" },
  { id: "5", title: "Set up project", project: "Track", status: "done", priority: "Low", due: "2026-12-28" },
  { id: "6", title: "Publish app", project: "Track", status: "done", priority: "High", due: "2026-12-29" },
];

const STORAGE_KEY = "track-tasks-v1";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(SAMPLE_TASKS);
  const [loaded, setLoaded] = useState(false);
  const [title, setTitle] = useState("");
  const [project, setProject] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [due, setDue] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setTasks(JSON.parse(saved) as Task[]);
    } catch {
      // Keep sample tasks if saved data cannot be read.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, loaded]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tasks;
    return tasks.filter(
      (t) => t.title.toLowerCase().includes(q) || t.project.toLowerCase().includes(q),
    );
  }, [tasks, search]);

  const doneCount = tasks.filter((t) => t.status === "done").length;
  const progress = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  function addTask(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    setTasks((current) => [
      {
        id: Date.now().toString(),
        title: title.trim(),
        project: project.trim() || "General",
        status: "todo",
        priority,
        due,
      },
      ...current,
    ]);
    setTitle("");
    setProject("");
    setDue("");
    setPriority("Medium");
  }

  function moveTask(id: string, status: Status) {
    setTasks((current) => current.map((t) => (t.id === id ? { ...t, status } : t)));
  }

  function deleteTask(id: string) {
    setTasks((current) => current.filter((t) => t.id !== id));
  }

  return (
    <main className="track-page">
      <header className="track-hero">
        <div>
          <p className="track-eyebrow">TRACK · BY JEEL MODIYA</p>
          <h1>Track</h1>
          <p className="track-sub">
            A simple project and task management app. Add tasks, move them across the board,
            and follow your progress in one place. No sign-up needed to try it.
          </p>
          <div className="track-actions">
            <a className="track-btn" href="#board">Open the board</a>
            <a className="track-btn ghost" href="https://jeel-modiya-portfolio-apz4.vercel.app/" target="_blank" rel="noreferrer">
              My portfolio
            </a>
          </div>
        </div>
        <div className="track-stats" aria-label="Task summary">
          <div><strong>{tasks.length}</strong><span>Total tasks</span></div>
          <div><strong>{tasks.filter((t) => t.status === "progress").length}</strong><span>In progress</span></div>
          <div><strong>{doneCount}</strong><span>Done</span></div>
          <div><strong>{progress}%</strong><span>Complete</span></div>
        </div>
      </header>

      <section className="track-panel" id="board">
        <form className="track-form" onSubmit={addTask}>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New task title" aria-label="New task title" />
          <input value={project} onChange={(e) => setProject(e.target.value)} placeholder="Project name" aria-label="Project name" />
          <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} aria-label="Priority">
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date" />
          <button type="submit">Add task</button>
        </form>

        <div className="track-tools">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks or projects..." aria-label="Search tasks" />
          <button type="button" onClick={() => setTasks(SAMPLE_TASKS)}>Reset sample tasks</button>
        </div>

        <div className="track-board">
          {COLUMNS.map((column) => (
            <section className="track-column" key={column.id} aria-label={column.title}>
              <h2>{column.title} <span>{visible.filter((t) => t.status === column.id).length}</span></h2>
              {visible.filter((t) => t.status === column.id).map((task) => (
                <article className="track-card" key={task.id}>
                  <div className="track-card-top">
                    <strong>{task.title}</strong>
                    <button type="button" aria-label={`Delete ${task.title}`} onClick={() => deleteTask(task.id)}>×</button>
                  </div>
                  <p>{task.project}{task.due ? ` · Due ${task.due}` : ""}</p>
                  <span className={`track-priority ${task.priority.toLowerCase()}`}>{task.priority} priority</span>
                  <div className="track-move">
                    {COLUMNS.filter((c) => c.id !== column.id).map((c) => (
                      <button key={c.id} type="button" onClick={() => moveTask(task.id, c.id)}>
                        Move to {c.title}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
              {visible.filter((t) => t.status === column.id).length === 0 && (
                <p className="track-empty">No tasks here yet.</p>
              )}
            </section>
          ))}
        </div>
        <p className="track-note">
          Your tasks are saved in this browser, so they stay here when you come back.
          Built with Next.js, TypeScript and Tailwind CSS.
        </p>
      </section>
    </main>
  );
}
