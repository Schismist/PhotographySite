// GET /api/availability -> { booked: ["2026-12-20", ...] }  (approved bookings only, no names)
const { all, send, today } = require('./_lib');
module.exports = async (req, res) => {
  try {
    const t = today();
    const booked = (await all()).filter((b) => b.status === 'approved' && b.date >= t).map((b) => b.date);
    send(res, 200, { booked: [...new Set(booked)] });
  } catch (e) {
    send(res, 500, { error: 'unavailable' });
  }
};
