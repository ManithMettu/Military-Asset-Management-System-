const express = require("express");
const Purchase = require("../models/Purchase");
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
      const purchase = await Purchase.create(payload);
      await logAction({
        user: req.user,
        action: "CREATE",
        entity: "PURCHASE",
        entityId: purchase._id.toString(),
        metadata: { base: purchase.base, equipmentType: purchase.equipmentType, quantity: purchase.quantity }
      });
      return res.status(201).json(purchase);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }
);

router.get("/", authorizeRoles("ADMIN", "LOGISTICS_OFFICER", "BASE_COMMANDER"), async (req, res) => {
  try {
    const query = {};
    if (req.query.base) query.base = req.query.base;
    if (req.query.equipmentType) query.equipmentType = req.query.equipmentType;
    if (req.query.dateFrom || req.query.dateTo) {
      query.purchasedAt = {};
      if (req.query.dateFrom) query.purchasedAt.$gte = new Date(req.query.dateFrom);
      if (req.query.dateTo) query.purchasedAt.$lte = new Date(req.query.dateTo);
    }
    if (req.user.role === "BASE_COMMANDER") query.base = req.user.assignedBase;

    const purchases = await Purchase.find(query).sort({ purchasedAt: -1 });
    return res.json(purchases);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
