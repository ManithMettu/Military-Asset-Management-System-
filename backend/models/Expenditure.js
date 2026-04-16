const mongoose = require("mongoose");

const expenditureSchema = new mongoose.Schema(
  {
    base: { type: String, required: true, trim: true },
    equipmentType: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    reason: { type: String, default: "" },
    expendedAt: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Expenditure", expenditureSchema);
