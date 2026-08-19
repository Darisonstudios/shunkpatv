const { allow, requireAdmin, supabase, json, fail, errorMessage, normalizeBooking } = require('../_lib/server');
const STATUSES = ['New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled'];
module.exports = async (req, res) => {
  if (!allow(req, res, ['PUT', 'DELETE'])) return;
  if (!requireAdmin(req, res)) return;
  try {
    const db = supabase(), id = req.query.id;
    if (req.method === 'DELETE') { const { error } = await db.from('bookings').delete().eq('id', id); if (error) throw error; return json(res, 200, { ok: true }); }
    const status = req.body && req.body.status;
    if (!STATUSES.includes(status)) return fail(res, 400, 'Invalid booking status.');
    const { data, error } = await db.from('bookings').update({ status }).eq('id', id).select().single();
    if (error) throw error;
    return json(res, 200, { booking: normalizeBooking(data) });
  } catch (error) { return fail(res, 500, errorMessage(error), error); }
};
