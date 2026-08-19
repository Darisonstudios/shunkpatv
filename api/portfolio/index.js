const { allow, requireAdmin, isAdmin, supabase, json, fail, errorMessage, normalizePortfolio, portfolioPayload } = require('../_lib/server');
module.exports = async (req, res) => {
  if (!allow(req, res, ['GET', 'POST'])) return;
  try {
    const admin = req.query.admin === '1';
    if (admin && !requireAdmin(req, res)) return;
    const db = supabase();
    if (req.method === 'GET') {
      let query = db.from('portfolio').select('*').order('created_at', { ascending: false });
      if (!admin) query = query.eq('published', true);
      const { data, error } = await query;
      if (error) throw error;
      return json(res, 200, { portfolio: data.map(normalizePortfolio) });
    }
    if (!requireAdmin(req, res)) return;
    const { data, error } = await db.from('portfolio').insert(portfolioPayload(req.body || {})).select().single();
    if (error) throw error;
    return json(res, 201, { portfolio: normalizePortfolio(data) });
  } catch (error) { return fail(res, error.status || 500, errorMessage(error), error); }
};
