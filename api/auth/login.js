const crypto = require('crypto');
const { allow, fail, json, setSession, requireEnv } = require('../_lib/server');
module.exports = async (req, res) => {
  if (!allow(req, res, ['POST'])) return;
  try {
    const { username, password } = req.body || {};
    const expectedUser = process.env.ADMIN_USERNAME || 'admin';
    const expectedPassword = requireEnv('ADMIN_PASSWORD');
    const safeEqual = (left, right) => {
      const a = Buffer.from(left || ''), b = Buffer.from(right || '');
      return a.length === b.length && crypto.timingSafeEqual(a, b);
    };
    const validUser = typeof username === 'string' && safeEqual(username, expectedUser);
    const validPassword = typeof password === 'string' && safeEqual(password, expectedPassword);
    if (!validUser || !validPassword) return fail(res, 401, 'Invalid username or password.');
    setSession(res); return json(res, 200, { ok: true });
  } catch (error) { return fail(res, 500, error.message, error); }
};
