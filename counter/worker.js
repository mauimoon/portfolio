// The shared Scream Counter for the xmauimoon case study.
//   GET  /       -> { total }
//   POST /?n=2   -> { total, added }   adds up to MAX_PER_CALL scares
// The number is one row in a D1 database. Each addition is a single UPDATE, so clicks that land together all count.
// LIMIT is Cloudflare's rate limiter: 60 scares a minute for each connection. Nothing about a visitor is written to the database.
const ORIGINS = ['https://jazelledayeck.com', 'https://www.jazelledayeck.com'];
const MAX_PER_CALL = 10;

// An IPv6 home or phone owns a whole /64, so that is treated as one connection.
function connection(ip) {
  if (!ip.includes(':')) return ip;
  const [head, tail] = ip.split('::');
  const a = head ? head.split(':') : [];
  const b = tail ? tail.split(':') : [];
  const full = tail === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b];
  return full.slice(0, 4).map((p) => p.replace(/^0+(?=.)/, '').toLowerCase()).join(':');
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const known = ORIGINS.includes(origin);
    const headers = { 'Cache-Control': 'no-store', Vary: 'Origin' };
    if (known) headers['Access-Control-Allow-Origin'] = origin;
    const reply = (body, status = 200) => Response.json(body, { status, headers });

    const url = new URL(request.url);
    if (url.pathname !== '/') return reply({ error: 'not found' }, 404);
    const read = () => env.DB.prepare('SELECT total FROM counter WHERE id = 1').first('total');

    try {
      if (request.method === 'GET') return reply({ total: await read() });
      if (request.method !== 'POST') return reply({ error: 'method not allowed' }, 405);
      if (!known) return reply({ error: 'not allowed' }, 403);

      const n = Number(url.searchParams.get('n') ?? 1);
      if (!Number.isInteger(n) || n < 1 || n > MAX_PER_CALL) return reply({ error: 'bad count' }, 400);

      const key = connection(request.headers.get('CF-Connecting-IP') ?? '');
      let added = 0;
      while (added < n && (await env.LIMIT.limit({ key })).success) added++;
      if (!added) return reply({ total: await read(), added }, 429);
      const total = await env.DB.prepare('UPDATE counter SET total = total + ? WHERE id = 1 RETURNING total').bind(added).first('total');
      return reply({ total, added });
    } catch {
      return reply({ error: 'counter unavailable' }, 503);
    }
  },
};
