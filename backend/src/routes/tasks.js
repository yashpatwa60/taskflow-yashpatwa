const { Router } = require("express");
const Task = require("../models/Task");
const Project = require("../models/Project");
const auth = require("../middleware/auth");
const { validateBody, required, isIn } = require("../middleware/validate");

const router = Router();
router.use(auth);

// GET /projects/:projectId/tasks
router.get("/projects/:projectId/tasks", async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ error: "not found" });

    const filter = { project_id: project._id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.assignee) filter.assignee_id = req.query.assignee;

    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
      Task.find(filter).sort({ created_at: -1 }).skip(skip).limit(limit),
      Task.countDocuments(filter),
    ]);

    res.json({ tasks, total, page, limit });
  } catch (err) {
    console.error("List tasks error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /projects/:projectId/tasks
router.post(
  "/projects/:projectId/tasks",
  validateBody({ title: [required] }),
  async (req, res) => {
    try {
      const project = await Project.findById(req.params.projectId);
      if (!project) return res.status(404).json({ error: "not found" });

      const { title, description, status, priority, assignee_id, due_date } = req.body;
      const task = await Task.create({
        title,
        description,
        status: status || "todo",
        priority: priority || "medium",
        project_id: project._id,
        assignee_id: assignee_id || null,
        due_date: due_date || null,
      });

      res.status(201).json(task);
    } catch (err) {
      if (err.name === "ValidationError") {
        const fields = {};
        for (const [key, val] of Object.entries(err.errors)) {
          fields[key] = val.message;
        }
        return res.status(400).json({ error: "validation failed", fields });
      }
      console.error("Create task error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// PATCH /tasks/:id
router.patch("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: "not found" });

    const allowed = ["title", "description", "status", "priority", "assignee_id", "due_date"];
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        task[key] = req.body[key];
      }
    }

    await task.save();
    res.json(task);
  } catch (err) {
    if (err.name === "ValidationError") {
      const fields = {};
      for (const [key, val] of Object.entries(err.errors)) {
        fields[key] = val.message;
      }
      return res.status(400).json({ error: "validation failed", fields });
    }
    console.error("Update task error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /tasks/:id
router.delete("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: "not found" });

    const project = await Project.findById(task.project_id);
    if (project && project.owner_id !== req.user.id) {
      return res.status(403).json({ error: "forbidden" });
    }

    await task.deleteOne();
    res.status(204).end();
  } catch (err) {
    console.error("Delete task error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
