const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const restaurantsRoutes = require("./routes/restaurants");
const ordersRoutes = require("./routes/orders");
const restaurantRoutes = require("./routes/restaurant");
const deliveryRoutes = require("./routes/delivery");

const app = express();

app.use(cors({ origin: true }));
app.use(express.json());

// Support both Cloud Functions (`/api/...`) and direct root (`/health`, `/restaurants`, etc.)
const api = express.Router();

api.get("/health", (req, res) => {
  res.json({
    ok: true,
    service: "swiggy-clone-backend",
    timestamp: new Date().toISOString(),
  });
});

api.use("/auth", authRoutes);
api.use("/restaurants", restaurantsRoutes);
api.use("/orders", ordersRoutes);
api.use("/restaurant", restaurantRoutes);
api.use("/delivery", deliveryRoutes);

app.use("/api", api);
app.use("/", api);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("API Error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

module.exports = app;
