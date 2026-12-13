// Shared helpers for the booking API (files starting with "_" are not public routes)
const crypto = require('crypto');
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

async function redis(cmd) {
  if (!URL_ || !TOKEN) throw new Error('Database not configured');
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

async function all() {
  const a = (await redis(['HGETALL', 'bookings'])) || [];
  const out = [];
  for (let i = 1; i < a.length; i += 2) {
    try { out.push(JSON.parse(a[i])); } catch (e) { /* skip bad row */ }
  }
  return out;
}

function sha(s) { return crypto.createHash('sha256').update(String(s)).digest(); }
function authed(req) {
  const pw = process.env.ADMIN_PASSWORD || '';
  const given = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!pw || !given) return false;
  return crypto.timingSafeEqual(sha(given), sha(pw));
}

const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z')) &&
  new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
// Today's date in the Philippines (UTC+8)
const today = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const addDays = (s, n) => new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const newId = () => Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
const ip = (req) => (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
function send(res, code, obj) { res.setHeader('Cache-Control', 'no-store'); res.status(code).json(obj); }

module.exports = { redis, all, authed, isDate, today, addDays, clean, newId, ip, send };
