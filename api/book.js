// POST /api/book -> creates a PENDING booking request
const { redis, all, isDate, today, addDays, clean, newId, ip, send } = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    const b = req.body || {};
    if (b.website) return send(res, 200, { ok: true }); // honeypot: bots fill this in
    const rec = {
      id: newId(), status: 'pending', created: new Date().toISOString(),
      name: clean(b.name, 80), contact: clean(b.contact, 120), date: clean(b.date, 10),
      type: clean(b.type, 40), length: clean(b.length, 40), place: clean(b.place, 120), notes: clean(b.notes, 500),
    };
    if (!rec.name || !rec.contact || !isDate(rec.date)) {
      return send(res, 400, { error: 'Please fill in your name, contact and pick a date.' });
    }
    const t = today();
    if (rec.date < t || rec.date > addDays(t, 365)) return send(res, 400, { error: 'Please pick a date within the next year.' });

    const key = 'rl:' + ip(req);               // max 5 requests per hour per visitor
    const n = await redis(['INCR', key]);
    if (n === 1) await redis(['EXPIRE', key, 3600]);
    if (n > 5) return send(res, 429, { error: 'Too many requests. Please message me directly.' });

    if ((await all()).some((x) => x.status === 'approved' && x.date === rec.date)) {
      return send(res, 409, { error: 'Sorry, that date is already booked. Please pick another.' });
    }
    await redis(['HSET', 'bookings', rec.id, JSON.stringify(rec)]);

    if (process.env.NOTIFY_WEBHOOK_URL) {      // optional: ping n8n / Discord / Telegram etc.
      try {
        await fetch(process.env.NOTIFY_WEBHOOK_URL, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(3000),
          body: JSON.stringify({ text: `New booking request: ${rec.name} wants ${rec.type} on ${rec.date} (${rec.contact})`, booking: rec }),
        });
      } catch (e) { /* notification is best-effort */ }
    }
    send(res, 200, { ok: true });
  } catch (e) {
    send(res, 500, { error: 'Could not save your request. Please message me directly.' });
  }
};
