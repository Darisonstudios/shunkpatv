const { allow, requireAdmin, supabase, json, fail, errorMessage, normalizePortfolio, portfolioPayload } = require('../_lib/server');
module.exports = async (req, res) => {
  if (!allow(req, res, ['PUT', 'DELETE'])) return;
  if (!requireAdmin(req, res)) return;
  try {
    const db = supabase(), id = req.query.id;
    if (req.method === 'DELETE') {
      const { error } = await db.from('portfolio').delete().eq('id', id); if (error) throw error;
      return json(res, 200, { ok: true });
    }
    const { data, error } = await db.from('portfolio').update(portfolioPayload(req.body || {})).eq('id', id).select().single();
    if (error) throw error;
    return json(res, 200, { portfolio: normalizePortfolio(data) });
  } catch (error) { return fail(res, error.status || 500, errorMessage(error), error); }
};
