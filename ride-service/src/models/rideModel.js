const pool = require("../config/db");

const createRideTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS rides(
      id SERIAL PRIMARY KEY,
      rider_id INTEGER NOT NULL,
      driver_id INTEGER,
      pickup TEXT NOT NULL,
      destination TEXT NOT NULL,
      distance_km NUMERIC(6,2) NOT NULL DEFAULT 1,
      fare NUMERIC(10,2) NOT NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'REQUESTED',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

module.exports = { createRideTable };
