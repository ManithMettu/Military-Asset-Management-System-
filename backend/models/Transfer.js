const mongoose = require("mongoose");

const transferSchema = new mongoose.Schema(
  {
    fromBase: { type: String, required: true, trim: true },
    toBase: { type: String, required: true, trim: true },
    equipmentType: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    transferredAt: { type: Date, default: Date.now },
    reason: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transfer", transferSchema);
