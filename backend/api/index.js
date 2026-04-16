const app = require("../app");
const { connectToDatabase } = require("../lib/db");

module.exports = async (req, res) => {
  try {
    await connectToDatabase();
    return app(req, res);
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    return res.status(500).json({ message: "Database connection failed" });
  }
};
