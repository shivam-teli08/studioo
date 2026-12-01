import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Brand from "../components/Brand.jsx";
import { api } from "../api/client.js";

const columns = [
  { id: "todo", title: "To do" },
  { id: "in-progress", title: "In progress" },
  { id: "done", title: "Done" },
];

export default function KanbanPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [movingTaskId, setMovingTaskId] = useState(null);

  const loadBoard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [projectResult, taskResult] = await Promise.all([
        api("/projects"),
        api(`/projects/${projectId}/kanban`),
      ]);
      setProject((projectResult.projects || []).find((item) => String(item._id) === projectId) || null);
      setTasks(Array.isArray(taskResult) ? taskResult : []);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { loadBoard(); }, [loadBoard]);

  async function createTask(event) {
    event.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSaving(true);
    setError("");
    try {
      const task = await api(`/projects/${projectId}/kanban`, {
        method: "POST",
        body: JSON.stringify({ title: title.trim(), description: description.trim() }),
      });
      setTasks((current) => [task, ...current]);
      setTitle("");
      setDescription("");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function moveTask(task, status) {
    if (!task || task.status === status || movingTaskId) return;
    const previousStatus = task.status || "todo";
    setError("");
    setMovingTaskId(task._id);
    setTasks((current) => current.map((item) => item._id === task._id ? { ...item, status } : item));
    try {
      const updatedTask = await api(`/projects/${projectId}/kanban/${task._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setTasks((current) => current.map((item) => item._id === task._id ? updatedTask : item));
    } catch (moveError) {
      setTasks((current) => current.map((item) => item._id === task._id ? { ...item, status: previousStatus } : item));
      setError(moveError.message);
    } finally {
      setMovingTaskId(null);
      setDraggedTaskId(null);
    }
  }

  return <main className="dashboard-shell">
    <header className="dashboard-header"><Brand compact /><Link className="board-back-link" to="/dashboard">← Projects</Link></header>
    <section className="board-content">
      <div className="board-heading"><div><p className="eyebrow">PROJECT WORKSPACE</p><h1>{project?.name || "Kanban board"}</h1><p>{project?.githubRepoName || "Organize tasks across your project."}</p></div><span className="board-count">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</span></div>
      <form className="task-form" onSubmit={createTask}>
        <div><label htmlFor="task-title">Task title</label><input id="task-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What needs to get done?" required /></div>
        <div><label htmlFor="task-description">Description</label><input id="task-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Add a little context" required /></div>
        <button className="primary-button" type="submit" disabled={saving || !title.trim() || !description.trim()}>{saving ? "Adding…" : "＋ Add task"}</button>
      </form>
      {error && <div className="form-alert" role="alert">{error}</div>}
      {loading ? <p className="projects-message">Loading your board…</p> : <div className="kanban-columns">
        {columns.map((column) => {
          const items = tasks.filter((task) => (task.status || "todo") === column.id);
          return <section className={`kanban-column${draggedTaskId ? " kanban-column-drop-ready" : ""}`} key={column.id}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => { event.preventDefault(); const task = tasks.find((item) => item._id === (event.dataTransfer.getData("text/plain") || draggedTaskId)); moveTask(task, column.id); }}>
            <div className="kanban-column-heading"><h2>{column.title}</h2><span>{items.length}</span></div>
            {items.length ? items.map((task) => <article className={`task-card${draggedTaskId === task._id ? " task-card-dragging" : ""}`} key={task._id}
              draggable={movingTaskId !== task._id}
              onDragStart={(event) => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", task._id); setDraggedTaskId(task._id); }}
              onDragEnd={() => setDraggedTaskId(null)}>
              <h3>{task.title}</h3><p>{task.description}</p><span className="task-drag-hint">Drag to move</span>
            </article>) : <p className="kanban-empty">Drop a task here</p>}
          </section>;
        })}
      </div>}
      {!project && !loading && !error && <p className="form-alert" role="status">This project could not be found.</p>}
    </section>
  </main>;
}
