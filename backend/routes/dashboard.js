const express = require("express");
const Purchase = require("../models/Purchase");
const Transfer = require("../models/Transfer");
const auth = require("../middleware/auth");
const { authorizeRoles } = require("../middleware/rbac");
const { getDashboardMetrics } = require("../utils/metrics");

const router = express.Router();
router.use(auth);

router.get("/", authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"), async (req, res) => {
  try {
    const requestedBase = req.query.base;
    const base = req.user.role === "BASE_COMMANDER" ? req.user.assignedBase : requestedBase;
    const metrics = await getDashboardMetrics({
      base,
      equipmentType: req.query.equipmentType,
      dateFrom: req.query.dateFrom,
      dateTo: req.query.dateTo
    });
    return res.json(metrics);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get(
  "/net-movement-details",
  authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"),
  async (req, res) => {
    try {
      const requestedBase = req.query.base;
      const base = req.user.role === "BASE_COMMANDER" ? req.user.assignedBase : requestedBase;
      const equipmentType = req.query.equipmentType;
      const dateFrom = req.query.dateFrom;
      const dateTo = req.query.dateTo;

      const purchaseQuery = {};
      if (base) purchaseQuery.base = base;
      if (equipmentType) purchaseQuery.equipmentType = equipmentType;
      if (dateFrom || dateTo) {
        purchaseQuery.purchasedAt = {};
        if (dateFrom) purchaseQuery.purchasedAt.$gte = new Date(dateFrom);
        if (dateTo) purchaseQuery.purchasedAt.$lte = new Date(dateTo);
      }

      const transferQuery = {};
      if (base) transferQuery.$or = [{ fromBase: base }, { toBase: base }];
      if (equipmentType) transferQuery.equipmentType = equipmentType;
      if (dateFrom || dateTo) {
        transferQuery.transferredAt = {};
        if (dateFrom) transferQuery.transferredAt.$gte = new Date(dateFrom);
        if (dateTo) transferQuery.transferredAt.$lte = new Date(dateTo);
      }

      const [purchases, transfers] = await Promise.all([
        Purchase.find(purchaseQuery).sort({ purchasedAt: -1 }),
        Transfer.find(transferQuery).sort({ transferredAt: -1 })
      ]);

      const transferIn = transfers.filter((entry) => !base || entry.toBase === base);
      const transferOut = transfers.filter((entry) => !base || entry.fromBase === base);

      return res.json({ purchases, transferIn, transferOut });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;
