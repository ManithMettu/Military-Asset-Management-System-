const express = require("express");
const Transfer = require("../models/Transfer");
const auth = require("../middleware/auth");
const { authorizeRoles, enforceBaseScope } = require("../middleware/rbac");
const { logAction } = require("../middleware/audit");

const router = express.Router();

router.use(auth);

router.post(
  "/",
  authorizeRoles("ADMIN", "LOGISTICS_OFFICER", "BASE_COMMANDER"),
  enforceBaseScope,
  async (req, res) => {
    try {
      const payload = { ...req.body, createdBy: req.user._id };
      const transfer = await Transfer.create(payload);
      await logAction({
        user: req.user,
        action: "CREATE",
        entity: "TRANSFER",
        entityId: transfer._id.toString(),
        metadata: {
          fromBase: transfer.fromBase,
          toBase: transfer.toBase,
          equipmentType: transfer.equipmentType,
          quantity: transfer.quantity
        }
      });
      return res.status(201).json(transfer);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }
);

router.get("/", authorizeRoles("ADMIN", "LOGISTICS_OFFICER", "BASE_COMMANDER"), async (req, res) => {
  try {
    const query = {};
    if (req.query.equipmentType) query.equipmentType = req.query.equipmentType;
    if (req.query.dateFrom || req.query.dateTo) {
      query.transferredAt = {};
      if (req.query.dateFrom) query.transferredAt.$gte = new Date(req.query.dateFrom);
      if (req.query.dateTo) query.transferredAt.$lte = new Date(req.query.dateTo);
    }
    if (req.query.base) query.$or = [{ fromBase: req.query.base }, { toBase: req.query.base }];
    if (req.user.role === "BASE_COMMANDER") {
      query.$or = [{ fromBase: req.user.assignedBase }, { toBase: req.user.assignedBase }];
    }

    const transfers = await Transfer.find(query).sort({ transferredAt: -1 });
    return res.json(transfers);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
