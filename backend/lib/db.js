const mongoose = require("mongoose");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/military_asset_management";

let cachedConnection = null;

async function connectToDatabase() {
  if (cachedConnection) return cachedConnection;

  const connection = await mongoose.connect(MONGODB_URI);
  cachedConnection = connection;
  return connection;
}

module.exports = { connectToDatabase };
