const pool = require("../config/db");

const createPaymentTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id SERIAL PRIMARY KEY,
      ride_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      amount NUMERIC(10,2) NOT NULL,
      payment_method VARCHAR(30) NOT NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
      gateway_reference VARCHAR(100),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

module.exports = { createPaymentTable };
