require("dotenv").config();
const app = require("./app");
const { connectToDatabase } = require("./lib/db");

const PORT = process.env.PORT || 5000;

connectToDatabase()
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  });
