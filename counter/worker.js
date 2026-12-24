// The shared Scream Counter for the xmauimoon case study.
//   GET  /       -> { total }
//   POST /?n=2   -> { total, added }   adds up to MAX_PER_CALL scares
// One Durable Object holds the number. It handles calls one at a time, so clicks that land together all count.
import { DurableObject } from 'cloudflare:workers';

const MAX_PER_CALL = 10;
const BURST = 30;        // scares one connection can add at once
const PER_SECOND = 1;    // how fast that allowance refills

export class ScreamCounter extends DurableObject {
  // Recent connections, in memory only. Nothing about a visitor is ever written to storage.
  recent = new Map();

  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS counter (id INTEGER PRIMARY KEY CHECK (id = 1), total INTEGER NOT NULL)');
    this.sql.exec('INSERT OR IGNORE INTO counter (id, total) VALUES (1, 0)');
  }

  total() {
    return this.sql.exec('SELECT total FROM counter WHERE id = 1').one().total;
  }

  add(n, who) {
    const added = this.allow(n, who);
    if (added) this.sql.exec('UPDATE counter SET total = total + ? WHERE id = 1', added);
    return { total: this.total(), added };
  }

  // How many of these n scares this connection may add right now.
  allow(n, who) {
    const now = Date.now();
    if (this.recent.size > 5000) this.forget(now);
    const seen = this.recent.get(who) ?? { left: BURST, at: now };
    const left = Math.min(BURST, seen.left + ((now - seen.at) / 1000) * PER_SECOND);
    const added = Math.min(n, Math.floor(left));
    this.recent.set(who, { left: left - added, at: now });
    return added;
  }

  // Drops connections whose allowance has fully refilled.
  forget(now) {
    for (const [who, s] of this.recent) {
      if (s.left + ((now - s.at) / 1000) * PER_SECOND >= BURST) this.recent.delete(who);
    }
  }
}

// An IPv6 home or phone owns a whole /64, so that is treated as one connection.
export function connection(ip) {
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
    const known = env.ALLOWED_ORIGINS.split(',').includes(origin);
    const headers = { 'Cache-Control': 'no-store', Vary: 'Origin' };
    if (known) headers['Access-Control-Allow-Origin'] = origin;
    const reply = (body, status = 200) => Response.json(body, { status, headers });

    const url = new URL(request.url);
    if (url.pathname !== '/') return reply({ error: 'not found' }, 404);

    const counter = env.COUNTER.get(env.COUNTER.idFromName(env.COUNTER_NAME));
    const start = Number(env.STARTING_COUNT) || 0;

    if (request.method === 'GET') return reply({ total: start + (await counter.total()) });

    if (request.method === 'POST') {
      if (!known) return reply({ error: 'not allowed' }, 403);
      const n = Number(url.searchParams.get('n') ?? 1);
      if (!Number.isInteger(n) || n < 1 || n > MAX_PER_CALL) return reply({ error: 'bad count' }, 400);
      const { total, added } = await counter.add(n, connection(request.headers.get('CF-Connecting-IP') ?? ''));
      return reply({ total: start + total, added }, added ? 200 : 429);
    }
    return reply({ error: 'method not allowed' }, 405);
  },
};
