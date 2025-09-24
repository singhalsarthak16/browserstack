const express = require("express");
const browserRoutes = require("./routes/browserRoutes");

const app = express();
const PORT = 3000;

// Register routes
app.use("/", browserRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Browser control service running on http://localhost:${PORT}`);
  console.log("Endpoints: /start, /stop, /cleanup, /geturl");
});