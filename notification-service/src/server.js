require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const app = express();

const notificationRoutes = require("./routes/notificationRoutes");
const { createNotificationTable } = require("./models/notificationModel");
const { notFound, errorHandler } = require("./middleware/errorHandler");

app.use(helmet());
app.use(cors());
app.use(express.json());

const limiter = rateLimit({ windowMs: 60 * 1000, max: 100 });
app.use(limiter);

app.use("/api/notifications", notificationRoutes);

app.get("/health", (req, res) => {
  res.json({ service: "notification-service", status: "UP" });
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 8087;

app.listen(PORT, async () => {
  try {
    await createNotificationTable();
    console.log(`notification-service running on ${PORT}`);
  } catch (err) {
    console.error("Failed to initialize database:", err);
    process.exit(1);
  }
});
