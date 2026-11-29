const express = require("express");
const cors = require("cors");

const ticketRoutes = require("./routes/ticket.routes");
const userRoutes = require("./routes/user.routes");
const app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Ticket Queue API is running",
  });
});

// Ticket routes
app.use("/api/tickets", ticketRoutes);
app.use("/api/users", userRoutes);

module.exports = app;
