require("dotenv").config();

const express = require("express");
const morgan = require("morgan");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));

const limiter = rateLimit({ windowMs: 60 * 1000, max: 300 });
app.use(limiter);

app.get("/health", (req, res) => {
  res.json({ service: "api-gateway", status: "UP" });
});

const proxyRoutes = {
  "/api/auth": process.env.AUTH_SERVICE,
  "/api/users": process.env.USER_SERVICE,
  "/api/drivers": process.env.DRIVER_SERVICE,
  "/api/rides": process.env.RIDE_SERVICE,
  "/api/payments": process.env.PAYMENT_SERVICE,
  "/api/location": process.env.LOCATION_SERVICE,
  "/api/notifications": process.env.NOTIFICATION_SERVICE,
};

for (const [path, target] of Object.entries(proxyRoutes)) {
  if (!target) {
    console.warn(`Warning: no target configured for ${path}`);
    continue;
  }
  app.use(path, createProxyMiddleware({ target, changeOrigin: true }));
}

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`API Gateway running on ${PORT}`);
});
