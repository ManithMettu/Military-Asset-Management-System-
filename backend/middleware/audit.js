const AuditLog = require("../models/AuditLog");

const logAction = async ({ user, action, entity, entityId = null, metadata = {} }) => {
  try {
    await AuditLog.create({
      userId: user?._id || null,
      userRole: user?.role || "UNKNOWN",
      action,
      entity,
      entityId,
      metadata
    });
  } catch (error) {
    // Logging should never block business operations.
    console.error("Audit log failed:", error.message);
  }
};

module.exports = { logAction };
