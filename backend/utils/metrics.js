const Inventory = require("../models/Inventory");
const Purchase = require("../models/Purchase");
const Transfer = require("../models/Transfer");
const Assignment = require("../models/Assignment");
const Expenditure = require("../models/Expenditure");

const sumQuantity = (docs) => docs.reduce((total, item) => total + item.quantity, 0);

const dateFilter = (dateFrom, dateTo, fieldName) => {
  const filter = {};
  if (!dateFrom && !dateTo) return filter;
  filter[fieldName] = {};
  if (dateFrom) filter[fieldName].$gte = new Date(dateFrom);
  if (dateTo) filter[fieldName].$lte = new Date(dateTo);
  return filter;
};

const getDashboardMetrics = async ({ base, equipmentType, dateFrom, dateTo }) => {
  const baseFilter = base ? { base } : {};
  const equipmentFilter = equipmentType ? { equipmentType } : {};
  const purchaseQuery = {
    ...baseFilter,
    ...equipmentFilter,
    ...dateFilter(dateFrom, dateTo, "purchasedAt")
  };
  const assignmentQuery = {
    ...baseFilter,
    ...equipmentFilter,
    ...dateFilter(dateFrom, dateTo, "assignedAt")
  };
  const expenditureQuery = {
    ...baseFilter,
    ...equipmentFilter,
    ...dateFilter(dateFrom, dateTo, "expendedAt")
  };

  const transfersBaseFilter = base ? { $or: [{ fromBase: base }, { toBase: base }] } : {};
  const transfersQuery = {
    ...transfersBaseFilter,
    ...equipmentFilter,
    ...dateFilter(dateFrom, dateTo, "transferredAt")
  };

  const [inventories, purchases, transfers, assignments, expenditures] = await Promise.all([
    Inventory.find({ ...baseFilter, ...equipmentFilter }),
    Purchase.find(purchaseQuery),
    Transfer.find(transfersQuery),
    Assignment.find(assignmentQuery),
    Expenditure.find(expenditureQuery)
  ]);

  const openingBalance = sumQuantity(inventories.map((i) => ({ quantity: i.openingBalance })));
  const purchasesQty = sumQuantity(purchases);
  const transfersInQty = sumQuantity(
    transfers.filter((t) => !base || t.toBase === base).map((t) => ({ quantity: t.quantity }))
  );
  const transfersOutQty = sumQuantity(
    transfers.filter((t) => !base || t.fromBase === base).map((t) => ({ quantity: t.quantity }))
  );
  const assignedQty = sumQuantity(assignments);
  const expendedQty = sumQuantity(expenditures);

  const netMovement = purchasesQty + transfersInQty - transfersOutQty;
  const closingBalance = openingBalance + netMovement - assignedQty - expendedQty;

  return {
    openingBalance,
    closingBalance,
    netMovement,
    purchases: purchasesQty,
    transferIn: transfersInQty,
    transferOut: transfersOutQty,
    assigned: assignedQty,
    expended: expendedQty
  };
};

module.exports = { getDashboardMetrics };
