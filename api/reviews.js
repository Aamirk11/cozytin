const { randomUUID, createHash, timingSafeEqual } = require('node:crypto');

async function redis(commands) {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  const response = await fetch(url + '/multi-exec', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands)
  });
  if (!response.ok) throw new Error('Review storage unavailable');
  const results = await response.json();
  if (results.some(result => result.error)) throw new Error('Review storage unavailable');
  return results.map(result => result.result);
}

function authorized(req) {
  const expected = Buffer.from('Bearer ' + process.env.REVIEW_ADMIN_TOKEN);
  const actual = Buffer.from(req.headers.authorization || '');
  return Boolean(process.env.REVIEW_ADMIN_TOKEN) && actual.length === expected.length && timingSafeEqual(actual, expected);
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET', 'POST', 'PATCH'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST, PATCH');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const admin = req.method === 'PATCH' || req.query.pending === '1';
  if (admin && !authorized(req)) return res.status(401).json({ error: 'Owner access required' });
  if (!(process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL) || !(process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN)) {
    return res.status(503).json({ error: 'Reviews are not available yet. Please try again later.' });
  }
  try {
    if (req.method === 'GET') {
      const [reviews] = await redis([['ZRANGE', admin ? 'cozy:reviews:pending' : 'cozy:reviews:approved', 0, admin ? 99 : 49, 'REV']]);
      return res.status(200).json(reviews.map(review => JSON.parse(review)));
    }
    if (!req.headers['content-type']?.startsWith('application/json')) return res.status(415).json({ error: 'Expected JSON' });
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!body || Array.isArray(body)) return res.status(400).json({ error: 'Invalid request' });
    if (req.method === 'POST') {
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const text = typeof body.text === 'string' ? body.text.trim() : '';
      const rating = body.rating;
      if (!name || name.length > 60 || text.length < 10 || text.length > 2000 || !Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Enter a name, a rating from 1 to 5, and a review of 10–2000 characters.' });
      }
      const address = req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
      const key = 'cozy:reviews:rate:' + createHash('sha256').update(String(address).split(',')[0].trim()).digest('hex');
      const [count] = await redis([['INCR', key], ['EXPIRE', key, 3600]]);
      if (count > 5) return res.status(429).json({ error: 'Too many reviews. Please try again later.' });
      const review = { id: randomUUID(), name, text, rating, createdAt: new Date().toISOString() };
      await redis([['ZADD', 'cozy:reviews:approved', Date.now(), JSON.stringify(review)]]);
      return res.status(201).json({ published: true });
    }
    if (!['approve', 'reject'].includes(body.action) || typeof body.id !== 'string') return res.status(400).json({ error: 'Invalid review action' });
    const [pending] = await redis([['ZRANGE', 'cozy:reviews:pending', 0, -1]]);
    const member = pending.find(review => JSON.parse(review).id === body.id);
    if (!member) return res.status(404).json({ error: 'Review no longer pending. Refresh the list.' });
    const commands = [['ZREM', 'cozy:reviews:pending', member]];
    if (body.action === 'approve') commands.push(['ZADD', 'cozy:reviews:approved', Date.parse(JSON.parse(member).createdAt), member]);
    await redis(commands);
    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(error instanceof SyntaxError ? 400 : 503).json({ error: error instanceof SyntaxError ? 'Invalid JSON' : 'Reviews are temporarily unavailable. Please try again.' });
  }
};
