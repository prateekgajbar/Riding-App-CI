// Server-side fare calculation - client can NEVER dictate the fare directly.
// Simple base + per-km model; swap this out for a real pricing engine later.
const BASE_FARE = 40; // currency units
const RATE_PER_KM = 12;

function calculateFare(distanceKm) {
  const distance = Number(distanceKm) > 0 ? Number(distanceKm) : 1;
  const fare = BASE_FARE + distance * RATE_PER_KM;
  return Math.round(fare * 100) / 100;
}

module.exports = { calculateFare };
