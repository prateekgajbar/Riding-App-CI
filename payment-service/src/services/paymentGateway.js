// Placeholder for a real payment gateway (Stripe / Razorpay / etc).
// The important part is the SHAPE of this function: callers must not be
// able to force a "SUCCESS" result themselves - only this module decides
// the outcome, based on a call to the actual gateway.
//
// TODO: replace the body with a real SDK call, e.g.:
//   const charge = await stripe.charges.create({ amount, currency, source });
//   return { success: charge.status === "succeeded", reference: charge.id };
async function processPayment({ amount, method }) {
  if (!amount || amount <= 0) {
    return { success: false, reference: null, reason: "Invalid amount" };
  }

  // Simulated gateway call - deterministic success for now since there's no
  // real provider wired up yet. Do NOT treat this as production-ready.
  const reference = `SIM-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  return { success: true, reference };
}

module.exports = { processPayment };
