// GET  /api/admin            -> list all bookings
// POST /api/admin {action}   -> approve | decline | delete | block   (needs Authorization: Bearer ADMIN_PASSWORD)
const { redis, all, authed, isDate, clean, newId, ip, send } = require('./_lib');
module.exports = async (req, res) => {
  try {
    if (!authed(req)) {
      const key = 'af:' + ip(req);              // slow down password guessing
      const n = await redis(['INCR', key]);
      if (n === 1) await redis(['EXPIRE', key, 900]);
      return send(res, n > 10 ? 429 : 401, { error: n > 10 ? 'Too many attempts. Try again later.' : 'Wrong password' });
    }
    if (req.method === 'GET') {
      const list = (await all()).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
      return send(res, 200, { bookings: list });
    }
    if (req.method !== 'POST') return send(res, 405, { error: 'Not allowed' });
    const { action, id, date, note } = req.body || {};

    if (action === 'block') {                   // mark a date as unavailable (booked outside the site)
      if (!isDate(date)) return send(res, 400, { error: 'Bad date' });
      const rec = { id: newId(), status: 'approved', created: new Date().toISOString(), name: 'Blocked', contact: '',
        date, type: 'Unavailable', length: '', place: '', notes: clean(note, 200) };
      await redis(['HSET', 'bookings', rec.id, JSON.stringify(rec)]);
      return send(res, 200, { ok: true });
    }
    const raw = id ? await redis(['HGET', 'bookings', String(id)]) : null;
    if (!raw) return send(res, 404, { error: 'Not found' });
    const rec = JSON.parse(raw);
    if (action === 'delete') {
      await redis(['HDEL', 'bookings', rec.id]);
    } else if (action === 'approve') {
      if ((await all()).some((x) => x.id !== rec.id && x.status === 'approved' && x.date === rec.date)) {
        return send(res, 409, { error: 'Another booking is already approved for that date.' });
      }
      rec.status = 'approved';
      await redis(['HSET', 'bookings', rec.id, JSON.stringify(rec)]);
    } else if (action === 'decline') {
      rec.status = 'declined';
      await redis(['HSET', 'bookings', rec.id, JSON.stringify(rec)]);
    } else {
      return send(res, 400, { error: 'Unknown action' });
    }
    send(res, 200, { ok: true });
  } catch (e) {
    send(res, 500, { error: 'Server error' });
  }
};
