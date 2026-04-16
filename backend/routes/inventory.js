const express = require("express");
const Inventory = require("../models/Inventory");
const auth = require("../middleware/auth");
const { authorizeRoles, enforceBaseScope } = require("../middleware/rbac");
const { logAction } = require("../middleware/audit");

const router = express.Router();
router.use(auth);

router.post(
  "/opening-balance",
  authorizeRoles("ADMIN", "BASE_COMMANDER"),
  enforceBaseScope,
  async (req, res) => {
    try {
      const { base, equipmentType, openingBalance } = req.body;
      const inventory = await Inventory.findOneAndUpdate(
        { base, equipmentType },
        { openingBalance },
        { new: true, upsert: true }
      );
      await logAction({
        user: req.user,
        action: "UPSERT",
        entity: "INVENTORY",
        entityId: inventory._id.toString(),
        metadata: { base, equipmentType, openingBalance }
      });
      return res.status(201).json(inventory);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }
);

router.get("/", authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"), async (req, res) => {
  try {
    const query = {};
    if (req.query.base) query.base = req.query.base;
    if (req.query.equipmentType) query.equipmentType = req.query.equipmentType;
    if (req.user.role === "BASE_COMMANDER") query.base = req.user.assignedBase;

    const inventories = await Inventory.find(query).sort({ base: 1, equipmentType: 1 });
    return res.json(inventories);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
