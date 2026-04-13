import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import TaskModal from "../components/TaskModal";
import { ArrowLeft, Plus, Pencil, Trash2, Loader2, CheckCircle2, Clock, Circle } from "lucide-react";

const STATUS_CONFIG = {
  todo: { label: "To Do", icon: Circle, color: "#6b7280" },
  in_progress: { label: "In Progress", icon: Clock, color: "#f59e0b" },
  done: { label: "Done", icon: CheckCircle2, color: "#10b981" },
};

const PRIORITY_COLORS = { low: "#6b7280", medium: "#3b82f6", high: "#ef4444" };

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [taskModal, setTaskModal] = useState(null); // null = closed, {} = new, {task} = edit
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  useEffect(() => {
    fetchProject();
  }, [id]);

  async function fetchProject() {
    try {
      const { data } = await api.get(`/projects/${id}`);
      setProject(data);
      setTasks(data.tasks || []);
      setEditName(data.name);
      setEditDesc(data.description || "");
    } catch (err) {
      if (err.response?.status === 404) setError("Project not found");
      else setError("Failed to load project");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveTask(form) {
    if (taskModal?.id) {
      const { data } = await api.patch(`/tasks/${taskModal.id}`, form);
      setTasks((prev) => prev.map((t) => (t.id === data.id ? data : t)));
    } else {
      const { data } = await api.post(`/projects/${id}/tasks`, form);
      setTasks((prev) => [data, ...prev]);
    }
  }

  async function handleStatusChange(task, newStatus) {
    const oldStatus = task.status;
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t)));
    try {
      await api.patch(`/tasks/${task.id}`, { status: newStatus });
    } catch {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: oldStatus } : t)));
    }
  }

  async function handleDeleteTask(taskId) {
    if (!confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch {
      setError("Failed to delete task");
    }
  }

  async function handleUpdateProject(e) {
    e.preventDefault();
    try {
      const { data } = await api.patch(`/projects/${id}`, { name: editName, description: editDesc });
      setProject(data);
      setEditing(false);
    } catch {
      setError("Failed to update project");
    }
  }

  async function handleDeleteProject() {
    if (!confirm("Delete this project and all its tasks?")) return;
    try {
      await api.delete(`/projects/${id}`);
      navigate("/");
    } catch {
      setError("Failed to delete project");
    }
  }

  const filteredTasks = filterStatus ? tasks.filter((t) => t.status === filterStatus) : tasks;

  if (loading) {
    return (
      <div className="center-page">
        <Loader2 className="spinner" size={32} />
        <p>Loading project...</p>
      </div>
    );
  }

  if (error && !project) {
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
        <button onClick={() => navigate("/")} className="btn btn-secondary">Back to Projects</button>
      </div>
    );
  }

  return (
    <div className="container">
      <button onClick={() => navigate("/")} className="btn btn-ghost back-btn">
        <ArrowLeft size={18} /> Back to Projects
      </button>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="project-header">
        {editing ? (
          <form onSubmit={handleUpdateProject} className="edit-form">
            <input value={editName} onChange={(e) => setEditName(e.target.value)} className="edit-title-input" />
            <input value={editDesc} onChange={(e) => setEditDesc(e.target.value)} placeholder="Description" />
            <div className="form-actions">
              <button type="button" onClick={() => setEditing(false)} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn btn-primary">Save</button>
            </div>
          </form>
        ) : (
          <>
            <div>
              <h1>{project.name}</h1>
              {project.description && <p className="text-muted">{project.description}</p>}
            </div>
            <div className="project-actions">
              <button onClick={() => setEditing(true)} className="btn btn-secondary btn-icon" title="Edit">
                <Pencil size={16} />
              </button>
              <button onClick={handleDeleteProject} className="btn btn-danger btn-icon" title="Delete">
                <Trash2 size={16} />
              </button>
            </div>
          </>
        )}
      </div>

      <div className="tasks-toolbar">
        <div className="filter-group">
          <label>Filter:</label>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <button onClick={() => setTaskModal({})} className="btn btn-primary">
          <Plus size={18} /> Add Task
        </button>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          <CheckCircle2 size={48} />
          <h3>{tasks.length === 0 ? "No tasks yet" : "No matching tasks"}</h3>
          <p>{tasks.length === 0 ? "Create your first task" : "Try a different filter"}</p>
        </div>
      ) : (
        <div className="tasks-list">
          {filteredTasks.map((task) => {
            const statusCfg = STATUS_CONFIG[task.status];
            const StatusIcon = statusCfg.icon;
            return (
              <div key={task.id} className="card task-card">
                <div className="task-card-left">
                  <select
                    value={task.status}
                    onChange={(e) => handleStatusChange(task, e.target.value)}
                    className="status-select"
                    style={{ color: statusCfg.color }}
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                  <div className="task-info">
                    <h4 className={task.status === "done" ? "task-done" : ""}>{task.title}</h4>
                    {task.description && <p className="text-muted text-small">{task.description}</p>}
                    <div className="task-meta">
                      <span className="badge" style={{ background: PRIORITY_COLORS[task.priority] + "22", color: PRIORITY_COLORS[task.priority] }}>
                        {task.priority}
                      </span>
                      {task.due_date && (
                        <span className="text-small text-muted">
                          Due {new Date(task.due_date).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="task-card-actions">
                  <button onClick={() => setTaskModal(task)} className="btn btn-ghost btn-icon" title="Edit">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => handleDeleteTask(task.id)} className="btn btn-ghost btn-icon" title="Delete">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {taskModal !== null && (
        <TaskModal
          task={taskModal?.id ? taskModal : null}
          onSave={handleSaveTask}
          onClose={() => setTaskModal(null)}
        />
      )}
    </div>
  );
}
