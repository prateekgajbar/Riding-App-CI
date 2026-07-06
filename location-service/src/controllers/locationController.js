const pool = require("../config/db");

exports.updateLocation = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.body;

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ message: "latitude and longitude are required" });
    }

    // Upsert: keep only the latest known location per user instead of an
    // ever-growing history table.
    const result = await pool.query(
      `INSERT INTO locations (user_id, latitude, longitude)
       VALUES ($1,$2,$3)
       ON CONFLICT (user_id)
       DO UPDATE SET latitude=$2, longitude=$3, updated_at=CURRENT_TIMESTAMP
       RETURNING *`,
      [req.user.id, latitude, longitude]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.getLocation = async (req, res, next) => {
  try {
    const requestedId = Number(req.params.userId);

    // NOTE: previously ANY authenticated user could look up ANY other
    // user's location (IDOR). We now only allow a user to fetch their own
    // location. A proper "share my location with my matched driver/rider"
    // flow needs ride-service to issue a short-lived, ride-scoped grant
    // (e.g. verify via an internal call that requestedId is the counterpart
    // on an active ride the caller is part of) - that's a follow-up, not a
    // quick patch, since it requires cross-service trust.
    if (requestedId !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to view this location" });
    }

    const result = await pool.query(
      `SELECT * FROM locations WHERE user_id=$1`,
      [requestedId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "No location on record" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};
