const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const taskSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuidv4 },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["todo", "in_progress", "done"],
      default: "todo",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    project_id: { type: String, ref: "Project", required: true },
    assignee_id: { type: String, ref: "User", default: null },
    due_date: { type: Date, default: null },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

taskSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return {
    id: obj._id,
    title: obj.title,
    description: obj.description,
    status: obj.status,
    priority: obj.priority,
    project_id: obj.project_id,
    assignee_id: obj.assignee_id,
    due_date: obj.due_date,
    created_at: obj.created_at,
    updated_at: obj.updated_at,
  };
};

module.exports = mongoose.model("Task", taskSchema);
