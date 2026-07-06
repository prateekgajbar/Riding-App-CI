// Centralized error handler - never leak raw DB/internal error messages to clients
function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

function errorHandler(err, req, res, next) {
  console.error(err); // keep full detail in server logs only

  if (err.code === "23505") {
    return res.status(409).json({ message: "Duplicate entry" });
  }
  if (err.code === "23503") {
    return res.status(400).json({ message: "Invalid reference (foreign key)" });
  }

  const status = err.status || 500;
  res.status(status).json({
    message: status === 500 ? "Internal server error" : err.message,
  });
}

module.exports = { notFound, errorHandler };
