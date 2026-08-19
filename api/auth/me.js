const { allow, json, isAdmin } = require('../_lib/server');
module.exports = (req, res) => { if (!allow(req, res, ['GET'])) return; json(res, 200, { authenticated: isAdmin(req) }); };
