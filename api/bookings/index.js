const { allow, requireAdmin, supabase, json, fail, errorMessage, normalizeBooking } = require('../_lib/server');
const SERVICES = ['Podcast Production', 'Event Coverage', 'Photography', 'Videography', 'Media Training', 'Other'];
function payload(body) {
  const text = value => typeof value === 'string' ? value.trim() : '';
  const full_name = text(body.fullName), phone = text(body.phone), email = text(body.email), service = text(body.service), project_date = text(body.projectDate);
  if (!full_name || !phone || !email || !service || !project_date) { const e = new Error('Full name, phone, email, service, and project date are required.'); e.status = 400; throw e; }
  if (!SERVICES.includes(service)) { const e = new Error('Invalid service selection.'); e.status = 400; throw e; }
  return { full_name, phone, email, service, project_date, location: text(body.location), duration: text(body.duration), message: text(body.message), preferred_contact: text(body.preferredContact) || 'Phone' };
}
module.exports = async (req, res) => {
  if (!allow(req, res, ['GET', 'POST'])) return;
  try {
    const db = supabase();
    if (req.method === 'GET') {
      if (!requireAdmin(req, res)) return;
      const { data, error } = await db.from('bookings').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return json(res, 200, { bookings: data.map(normalizeBooking) });
    }
    const { data, error } = await db.from('bookings').insert(payload(req.body || {})).select().single();
    if (error) throw error;
    return json(res, 201, { booking: normalizeBooking(data) });
  } catch (error) { return fail(res, error.status || 500, errorMessage(error), error); }
};
