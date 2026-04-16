const express = require("express");
const Assignment = require("../models/Assignment");
const Expenditure = require("../models/Expenditure");
const auth = require("../middleware/auth");
const { authorizeRoles, enforceBaseScope } = require("../middleware/rbac");
const { logAction } = require("../middleware/audit");

const router = express.Router();

router.use(auth);

router.post(
  "/assign",
  authorizeRoles("ADMIN", "BASE_COMMANDER"),
  enforceBaseScope,
  async (req, res) => {
    try {
      const payload = { ...req.body, createdBy: req.user._id };
      const assignment = await Assignment.create(payload);
      await logAction({
        user: req.user,
        action: "CREATE",
        entity: "ASSIGNMENT",
        entityId: assignment._id.toString(),
        metadata: { base: assignment.base, equipmentType: assignment.equipmentType, quantity: assignment.quantity }
      });
      return res.status(201).json(assignment);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }
);

router.post(
  "/expend",
  authorizeRoles("ADMIN", "BASE_COMMANDER"),
  enforceBaseScope,
  async (req, res) => {
    try {
      const payload = { ...req.body, createdBy: req.user._id };
      const expenditure = await Expenditure.create(payload);
      await logAction({
        user: req.user,
        action: "CREATE",
        entity: "EXPENDITURE",
        entityId: expenditure._id.toString(),
        metadata: {
          base: expenditure.base,
          equipmentType: expenditure.equipmentType,
          quantity: expenditure.quantity
        }
      });
      return res.status(201).json(expenditure);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }
);

router.get("/", authorizeRoles("ADMIN", "BASE_COMMANDER"), async (req, res) => {
  try {
    const base = req.user.role === "BASE_COMMANDER" ? req.user.assignedBase : req.query.base;
    const filter = {};
    if (base) filter.base = base;
    if (req.query.equipmentType) filter.equipmentType = req.query.equipmentType;

    const [assignments, expenditures] = await Promise.all([
      Assignment.find(filter).sort({ assignedAt: -1 }),
      Expenditure.find(filter).sort({ expendedAt: -1 })
    ]);

    return res.json({ assignments, expenditures });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
