/**
 * Netlify Function: /api/newsletter/*
 * Stores one Netlify Blob per subscriber, so two sign-ups at once can't overwrite each other.
 * Admin routes require the JWT issued by admin.js.
 */
const crypto = require('crypto');
const { connectLambda, getStore } = require('@netlify/blobs');

const HEADERS = { 'Content-Type': 'application/json' };
const EMAIL_RE = /^[^@\s,;<>"]+@[^@\s,;<>"]+\.[^@\s,;<>"]+$/;

const reply = (statusCode, body) => ({ statusCode, headers: HEADERS, body: JSON.stringify(body) });
const keyFor = (email) => crypto.createHash('sha256').update(email).digest('hex');

function isAdmin(event) {
  const secret = process.env.JWT_SECRET;
  if (!secret) return false;
  const token = (event.headers.authorization || '').replace(/^bearer\s+/i, '');
  const [hdr, body, sig] = token.split('.');
  if (!sig) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${hdr}.${body}`).digest('base64url');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  return payload.role === 'admin' && payload.exp > Date.now() / 1000;
}

// A token is "<blob key>.<random secret>", so it can be looked up directly.
async function findByToken(store, token) {
  const key = String(token || '').split('.')[0];
  if (!/^[a-f0-9]{64}$/.test(key)) return null;
  const sub = await store.get(key, { type: 'json' });
  return sub && sub.token === token ? { key, sub } : null;
}

exports.handler = async (event) => {
  const path = event.path.replace(/^\/(api|\.netlify\/functions)\/newsletter\/?/, '').replace(/\/$/, '');
  const method = event.httpMethod;

  try {
    connectLambda(event);
    const store = getStore('newsletter-subscribers');

    if (method === 'POST' && path === 'subscribe') {
      const data = JSON.parse(event.body || '{}');
      const ok = { message: 'Thank you. You are on the L-PRES newsletter list.' };
      if (data.website) return reply(200, ok); // honeypot
      const email = String(data.email || '').trim().toLowerCase();
      if (email.length > 200 || !EMAIL_RE.test(email)) return reply(400, { detail: 'Please enter a valid email address.' });
      if (data.consent !== true) return reply(400, { detail: 'Please tick the consent box to subscribe.' });

      const key = keyFor(email);
      const existing = await store.get(key, { type: 'json' });
      await store.setJSON(key, existing
        ? { ...existing, is_active: true }
        : {
            email,
            name: String(data.name || '').trim().slice(0, 100),
            token: `${key}.${crypto.randomBytes(24).toString('base64url')}`,
            is_active: true,
            created_at: new Date().toISOString(),
          });
      return reply(200, ok);
    }

    if (method === 'POST' && path === 'unsubscribe') {
      const found = await findByToken(store, JSON.parse(event.body || '{}').token);
      if (!found) return reply(404, { detail: 'This unsubscribe link is not valid.' });
      await store.setJSON(found.key, { ...found.sub, is_active: false });
      return reply(200, { message: 'You have been unsubscribed.' });
    }

    if (path === 'admin/subscribers' || path.startsWith('admin/subscribers/')) {
      if (!isAdmin(event)) return reply(401, { detail: 'Unauthorized' });

      if (method === 'GET' && path === 'admin/subscribers') {
        const { blobs } = await store.list();
        const subs = await Promise.all(blobs.map((b) => store.get(b.key, { type: 'json' })));
        return reply(200, subs
          .filter(Boolean)
          .sort((a, b) => b.created_at.localeCompare(a.created_at))
          .map((s) => ({ ...s, id: s.token })));
      }

      if (method === 'DELETE') {
        const found = await findByToken(store, decodeURIComponent(path.split('/')[2] || ''));
        if (!found) return reply(404, { detail: 'Subscriber not found' });
        await store.delete(found.key);
        return reply(200, { message: 'Subscriber deleted' });
      }
    }

    return reply(404, { detail: 'Not found' });
  } catch (err) {
    console.error('Newsletter error:', err.message);
    return reply(500, { detail: 'Something went wrong. Please try again later.' });
  }
};
