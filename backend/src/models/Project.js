const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const projectSchema = new mongoose.Schema(
  {
    _id: { type: String, default: uuidv4 },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    owner_id: { type: String, ref: "User", required: true },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);

projectSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return { id: obj._id, name: obj.name, description: obj.description, owner_id: obj.owner_id, created_at: obj.created_at };
};

module.exports = mongoose.model("Project", projectSchema);
