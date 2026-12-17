require("dotenv").config();
const app = require("./src/app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 5000;

// Start the server only after the database is connected
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`FindIt Hostel API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  });
