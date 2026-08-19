const { allow, json, clearSession } = require('../_lib/server');
module.exports = (req, res) => { if (!allow(req, res, ['POST'])) return; clearSession(res); json(res, 200, { ok: true }); };
