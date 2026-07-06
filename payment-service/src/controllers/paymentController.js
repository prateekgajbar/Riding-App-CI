const pool = require("../config/db");
const axios = require("axios");
const { processPayment } = require("../services/paymentGateway");

const RIDE_SERVICE = process.env.RIDE_SERVICE || "http://ride-service:8084";
const FARE_TOLERANCE = 0.01;

exports.createPayment = async (req, res, next) => {
  try {
    const { ride_id, amount, payment_method } = req.body;

    if (!ride_id || !amount || !payment_method) {
      return res.status(400).json({ message: "ride_id, amount and payment_method are required" });
    }

    // Verify the real fare with ride-service instead of trusting whatever
    // amount the client sends. This closes the "pay ₹1 for a ₹1000 ride" hole.
    let ride;
    try {
      const rideRes = await axios.get(`${RIDE_SERVICE}/api/rides/${ride_id}`, {
        headers: { Authorization: req.headers.authorization },
      });
      ride = rideRes.data;
    } catch (err) {
      return res.status(400).json({ message: "Could not verify ride for payment" });
    }

    if (!ride || ride.rider_id !== req.user.id) {
      return res.status(403).json({ message: "This ride does not belong to you" });
    }

    if (Math.abs(Number(ride.fare) - Number(amount)) > FARE_TOLERANCE) {
      return res.status(400).json({ message: "Amount does not match ride fare" });
    }

    const gatewayResult = await processPayment({ amount, method: payment_method });

    const result = await pool.query(
      `INSERT INTO payments (ride_id, user_id, amount, payment_method, status, gateway_reference)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [
        ride_id,
        req.user.id,
        amount,
        payment_method,
        gatewayResult.success ? "SUCCESS" : "FAILED",
        gatewayResult.reference,
      ]
    );

    const statusCode = gatewayResult.success ? 201 : 402;
    res.status(statusCode).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.getPayments = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT * FROM payments WHERE user_id=$1 ORDER BY id DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};
