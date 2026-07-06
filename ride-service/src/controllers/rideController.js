const pool = require("../config/db");
const { calculateFare } = require("../utils/fare");

exports.createRide = async (req, res, next) => {
  try {
    const { pickup, destination, distance_km } = req.body;

    if (!pickup || !destination) {
      return res.status(400).json({ message: "pickup and destination are required" });
    }

    // Fare is ALWAYS computed server-side. Client-supplied fare is ignored.
    const fare = calculateFare(distance_km);

    const result = await pool.query(
      `INSERT INTO rides (rider_id, pickup, destination, distance_km, fare)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING *`,
      [req.user.id, pickup, destination, distance_km || 1, fare]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.acceptRide = async (req, res, next) => {
  try {
    const { rideId } = req.params;

    // Atomic: only succeeds if ride is still REQUESTED and unclaimed.
    // Prevents two drivers from accepting the same ride (race condition).
    const result = await pool.query(
      `UPDATE rides
       SET driver_id=$1, status='ACCEPTED'
       WHERE id=$2 AND status='REQUESTED' AND driver_id IS NULL
       RETURNING *`,
      [req.user.id, rideId]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({ message: "Ride already accepted or not available" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.startRide = async (req, res, next) => {
  try {
    const { rideId } = req.params;

    // Only the assigned driver can start the ride, and only from ACCEPTED state.
    const result = await pool.query(
      `UPDATE rides
       SET status='STARTED'
       WHERE id=$1 AND driver_id=$2 AND status='ACCEPTED'
       RETURNING *`,
      [rideId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({ message: "Ride cannot be started (wrong state or not your ride)" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.completeRide = async (req, res, next) => {
  try {
    const { rideId } = req.params;

    // Only the assigned driver can complete the ride, and only from STARTED state.
    const result = await pool.query(
      `UPDATE rides
       SET status='COMPLETED'
       WHERE id=$1 AND driver_id=$2 AND status='STARTED'
       RETURNING *`,
      [rideId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({ message: "Ride cannot be completed (wrong state or not your ride)" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.getRideHistory = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT * FROM rides WHERE rider_id=$1 ORDER BY id DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

exports.getDriverRideHistory = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT * FROM rides WHERE driver_id=$1 ORDER BY id DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

// Internal endpoint - used by payment-service to verify a ride's real fare
// before accepting payment. Should be protected by an internal API key in
// front of the gateway in production.
exports.getRideById = async (req, res, next) => {
  try {
    const { rideId } = req.params;
    const result = await pool.query(`SELECT * FROM rides WHERE id=$1`, [rideId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Ride not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};
