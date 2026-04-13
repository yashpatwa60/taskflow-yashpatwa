require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Project = require("./models/Project");
const Task = require("./models/Task");
const { MONGO_URI } = require("./config");

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB for seeding...");

  // Clear existing data
  await Task.deleteMany({});
  await Project.deleteMany({});
  await User.deleteMany({});

  // Create seed user
  const user = await User.create({
    name: "Jane Doe",
    email: "jane@example.com",
    password: "secret123",
  });
  console.log(`Created user: ${user.email} (password: secret123)`);

  // Create seed project
  const project = await Project.create({
    name: "Website Redesign",
    description: "Q2 website redesign project",
    owner_id: user._id,
  });
  console.log(`Created project: ${project.name}`);

  // Create 3 tasks with different statuses
  const tasks = await Task.insertMany([
    {
      title: "Design homepage mockup",
      description: "Create wireframes and high-fidelity mockup for the new homepage",
      status: "done",
      priority: "high",
      project_id: project._id,
      assignee_id: user._id,
    },
    {
      title: "Implement authentication flow",
      description: "Build login and registration pages with JWT auth",
      status: "in_progress",
      priority: "high",
      project_id: project._id,
      assignee_id: user._id,
    },
    {
      title: "Write API documentation",
      description: "Document all REST endpoints with request/response examples",
      status: "todo",
      priority: "low",
      project_id: project._id,
      assignee_id: null,
    },
  ]);
  console.log(`Created ${tasks.length} tasks`);

  await mongoose.connection.close();
  console.log("Seeding complete!");
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
