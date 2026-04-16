const mongoose = require("mongoose");

const purchaseSchema = new mongoose.Schema(
  {
    base: { type: String, required: true, trim: true },
    equipmentType: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitCost: { type: Number, default: 0, min: 0 },
    purchasedAt: { type: Date, default: Date.now },
    note: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Purchase", purchaseSchema);
