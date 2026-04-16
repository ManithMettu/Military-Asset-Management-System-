const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");
const { authorizeRoles } = require("../middleware/rbac");
const { logAction } = require("../middleware/audit");

const router = express.Router();

router.post("/register", auth, authorizeRoles("ADMIN"), async (req, res) => {
  try {
    const { name, email, password, role, assignedBase } = req.body;
    const user = await User.create({ name, email, password, role, assignedBase });
    await logAction({
      user: req.user,
      action: "CREATE",
      entity: "USER",
      entityId: user._id.toString(),
      metadata: { role: user.role, assignedBase: user.assignedBase }
    });
    return res.status(201).json({ message: "User created" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        assignedBase: user.assignedBase
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
