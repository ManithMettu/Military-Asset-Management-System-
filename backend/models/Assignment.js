const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
  {
    base: { type: String, required: true, trim: true },
    equipmentType: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    assignedTo: { type: String, required: true, trim: true },
    assignedBy: { type: String, default: "" },
    assignedAt: { type: Date, default: Date.now },
    note: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assignment", assignmentSchema);
