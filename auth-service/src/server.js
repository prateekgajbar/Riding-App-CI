require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const app = express();

const authRoutes = require("./routes/authRoutes");
const { createUserTable } = require("./models/userModel");
const { notFound, errorHandler } = require("./middleware/errorHandler");

app.use(helmet());
app.use(cors());
app.use(express.json());

const limiter = rateLimit({ windowMs: 60 * 1000, max: 100 });
app.use(limiter);

app.use("/api/auth", authRoutes);

app.get("/health", (req, res) => {
  res.json({ service: "auth-service", status: "UP" });
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 8081;

app.listen(PORT, async () => {
  try {
    await createUserTable();
    console.log(`auth-service running on ${PORT}`);
  } catch (err) {
    console.error("Failed to initialize database:", err);
    process.exit(1);
  }
});
