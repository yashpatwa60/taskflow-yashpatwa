const { Router } = require("express");
const Project = require("../models/Project");
const Task = require("../models/Task");
const auth = require("../middleware/auth");
const { validateBody, required } = require("../middleware/validate");

const router = Router();
router.use(auth);

// GET /projects
router.get("/", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const [projects, total] = await Promise.all([
      Project.find({ owner_id: req.user.id }).sort({ created_at: -1 }).skip(skip).limit(limit),
      Project.countDocuments({ owner_id: req.user.id }),
    ]);

    res.json({ projects, total, page, limit });
  } catch (err) {
    console.error("List projects error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /projects
router.post(
  "/",
  validateBody({ name: [required] }),
  async (req, res) => {
    try {
      const { name, description } = req.body;
      const project = await Project.create({ name, description, owner_id: req.user.id });
      res.status(201).json(project);
    } catch (err) {
      console.error("Create project error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// GET /projects/:id
router.get("/:id", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "not found" });

    const tasks = await Task.find({ project_id: project._id }).sort({ created_at: -1 });
    res.json({ ...project.toJSON(), tasks });
  } catch (err) {
    console.error("Get project error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /projects/:id/stats
router.get("/:id/stats", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "not found" });

    const tasks = await Task.find({ project_id: project._id });

    const byStatus = { todo: 0, in_progress: 0, done: 0 };
    const byAssignee = {};

    for (const task of tasks) {
      byStatus[task.status]++;
      const key = task.assignee_id || "unassigned";
      byAssignee[key] = (byAssignee[key] || 0) + 1;
    }

    res.json({ total: tasks.length, by_status: byStatus, by_assignee: byAssignee });
  } catch (err) {
    console.error("Project stats error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /projects/:id
router.patch("/:id", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "not found" });
    if (project.owner_id !== req.user.id) return res.status(403).json({ error: "forbidden" });

    const { name, description } = req.body;
    if (name !== undefined) project.name = name;
    if (description !== undefined) project.description = description;
    await project.save();

    res.json(project);
  } catch (err) {
    console.error("Update project error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /projects/:id
router.delete("/:id", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "not found" });
    if (project.owner_id !== req.user.id) return res.status(403).json({ error: "forbidden" });

    await Task.deleteMany({ project_id: project._id });
    await project.deleteOne();

    res.status(204).end();
  } catch (err) {
    console.error("Delete project error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
