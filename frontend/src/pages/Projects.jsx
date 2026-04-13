import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { Plus, Folder, Loader2 } from "lucide-react";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  async function fetchProjects() {
    try {
      const { data } = await api.get("/projects");
      setProjects(data.projects);
    } catch (err) {
      setError("Failed to load projects");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const { data } = await api.post("/projects", { name: newName, description: newDesc });
      setProjects((prev) => [data, ...prev]);
      setNewName("");
      setNewDesc("");
      setShowCreate(false);
    } catch (err) {
      setError("Failed to create project");
    } finally {
      setCreating(false);
    }
  }

  if (loading) {
    return (
      <div className="center-page">
        <Loader2 className="spinner" size={32} />
        <p>Loading projects...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>Projects</h1>
        <button onClick={() => setShowCreate(true)} className="btn btn-primary">
          <Plus size={18} /> New Project
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showCreate && (
        <div className="card create-form">
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Project name *" autoFocus />
            </div>
            <div className="form-group">
              <input value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Description (optional)" />
            </div>
            <div className="form-actions">
              <button type="button" onClick={() => setShowCreate(false)} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={creating}>
                {creating ? "Creating..." : "Create"}
              </button>
            </div>
          </form>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="empty-state">
          <Folder size={48} />
          <h3>No projects yet</h3>
          <p>Create your first project to get started</p>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((p) => (
            <Link to={`/projects/${p.id}`} key={p.id} className="card project-card">
              <h3>{p.name}</h3>
              {p.description && <p className="text-muted">{p.description}</p>}
              <span className="text-small text-muted">
                Created {new Date(p.created_at).toLocaleDateString()}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
