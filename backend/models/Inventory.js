const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
  {
    base: { type: String, required: true, trim: true },
    equipmentType: { type: String, required: true, trim: true },
    openingBalance: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

inventorySchema.index({ base: 1, equipmentType: 1 }, { unique: true });

module.exports = mongoose.model("Inventory", inventorySchema);
