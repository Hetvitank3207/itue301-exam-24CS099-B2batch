function calculateCharge(weightKg, serviceType = 'standard') {
  const base = 50 + 20 * weightKg;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(base * multiplier);
}

function generateTrackingId() {
  return `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
}

module.exports = {
  calculateCharge,
  generateTrackingId,
};
