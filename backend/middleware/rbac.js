const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Forbidden: insufficient permissions" });
  }
  return next();
};

const enforceBaseScope = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  if (req.user.role === "ADMIN") return next();
  if (req.user.role === "BASE_COMMANDER" && req.user.assignedBase) {
    const scopedBase =
      req.body.base ||
      req.body.fromBase ||
      req.body.toBase ||
      req.query.base ||
      req.params.base;
    if (!scopedBase || scopedBase === req.user.assignedBase) return next();
    return res.status(403).json({ message: "Forbidden: base scope violation" });
  }
  return next();
};

module.exports = { authorizeRoles, enforceBaseScope };
