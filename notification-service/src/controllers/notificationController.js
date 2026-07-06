const pool = require("../config/db");

// Internal service-to-service calls (e.g. ride-service telling a driver
// "you got a new ride") must present this shared key. This stops any
// logged-in end user from spamming notifications into other users' inboxes.
const INTERNAL_KEY = process.env.INTERNAL_SERVICE_KEY;

exports.sendNotification = async (req, res, next) => {
  try {
    const { title, message, type } = req.body;
    const isInternalCall =
      INTERNAL_KEY && req.headers["x-internal-key"] === INTERNAL_KEY;

    // target_user_id is only honored for trusted internal callers.
    // A regular end user can only ever create a notification for themselves.
    const targetUserId = isInternalCall && req.body.user_id
      ? req.body.user_id
      : req.user.id;

    if (!title || !message) {
      return res.status(400).json({ message: "title and message are required" });
    }

    const result = await pool.query(
      `INSERT INTO notifications (user_id, title, message, type)
       VALUES ($1,$2,$3,$4)
       RETURNING *`,
      [targetUserId, title, message, type || "INFO"]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.getNotifications = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT * FROM notifications WHERE user_id=$1 ORDER BY id DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};
