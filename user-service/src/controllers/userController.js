const pool = require("../config/db");

exports.getProfile = async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT * FROM user_profiles WHERE user_id=$1",
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.createProfile = async (req, res, next) => {
  try {
    const { full_name, phone, address } = req.body;

    if (!full_name || !phone) {
      return res.status(400).json({ message: "full_name and phone are required" });
    }

    const result = await pool.query(
      `INSERT INTO user_profiles
       (user_id,full_name,phone,address)
       VALUES($1,$2,$3,$4)
       RETURNING *`,
      [req.user.id, full_name, phone, address]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};
