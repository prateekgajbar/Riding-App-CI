const pool = require("../config/db");

exports.registerDriver = async (req, res, next) => {
  try {
    const {
      full_name,
      vehicle_number,
      vehicle_type
    } = req.body;

    const result = await pool.query(
      `INSERT INTO drivers
      (user_id,full_name,vehicle_number,vehicle_type)
      VALUES($1,$2,$3,$4)
      RETURNING *`,
      [
        req.user.id,
        full_name,
        vehicle_number,
        vehicle_type
      ]
    );

    res.status(201).json(result.rows[0]);

  } catch (err) {
    next(err);
  }
};

exports.getDriver = async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT * FROM drivers WHERE user_id=$1",
      [req.user.id]
    );

    res.json(result.rows);

  } catch (err) {
    next(err);
  }
};

const VALID_STATUSES = ["ONLINE", "OFFLINE", "BUSY"];

exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `status must be one of: ${VALID_STATUSES.join(", ")}`
      });
    }

    const result = await pool.query(
      `UPDATE drivers
       SET status=$1
       WHERE user_id=$2
       RETURNING *`,
      [
        status,
        req.user.id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Driver profile not found" });
    }

    res.json(result.rows[0]);

  } catch (err) {
    next(err);
  }
};
