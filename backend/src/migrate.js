require("dotenv").config();
const mongoose = require("mongoose");
const { MONGO_URI } = require("./config");

async function migrate() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB for migrations...");

  const db = mongoose.connection.db;

  // Ensure indexes on User collection
  const usersCollection = db.collection("users");
  await usersCollection.createIndex({ email: 1 }, { unique: true });
  console.log("Created unique index on users.email");

  // Ensure indexes on Project collection
  const projectsCollection = db.collection("projects");
  await projectsCollection.createIndex({ owner_id: 1 });
  console.log("Created index on projects.owner_id");

  // Ensure indexes on Task collection
  const tasksCollection = db.collection("tasks");
  await tasksCollection.createIndex({ project_id: 1 });
  await tasksCollection.createIndex({ assignee_id: 1 });
  await tasksCollection.createIndex({ status: 1 });
  await tasksCollection.createIndex({ project_id: 1, status: 1 });
  console.log("Created indexes on tasks collection");

  await mongoose.connection.close();
  console.log("Migrations complete!");
}

migrate().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});
