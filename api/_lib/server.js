const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');

const SESSION_COOKIE = 'shunkpa_admin';
const SESSION_MAX_AGE = 60 * 60 * 12;

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    const error = new Error(`Server configuration error: ${name} is missing.`);
    error.code = 'MISSING_ENV';
    throw error;
  }
  return value;
}

function supabase() {
  return createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

function json(res, status, data) {
  res.status(status).json(data);
}

function errorMessage(error) {
  if (error && error.code === 'MISSING_ENV') return error.message;
  const message = String(error && error.message || 'Unexpected server error.');
  if (/Invalid API key|JWT|not authorized|permission denied/i.test(message)) return 'Supabase authentication/credentials error. Check server-side Supabase credentials.';
  if (/bucket/i.test(message)) return 'Supabase Storage bucket error. Confirm the shunkpa-media bucket exists.';
  if (/relation|column|schema cache|does not exist/i.test(message)) return 'Database schema error. Apply the Supabase migration before using this feature.';
  return message;
}

function fail(res, status, error, detail) {
  if (detail) console.error('[Shunkpa API]', detail);
  return json(res, status, { error });
}

function parseCookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').map(v => v.trim()).filter(Boolean).map(v => {
    const index = v.indexOf('=');
    return [v.slice(0, index), decodeURIComponent(v.slice(index + 1))];
  }));
}
function b64(value) { return Buffer.from(value).toString('base64url'); }
function sign(value) { return crypto.createHmac('sha256', requireEnv('ADMIN_SESSION_SECRET')).update(value).digest('base64url'); }
function setSession(res) {
  const payload = b64(JSON.stringify({ role: 'admin', exp: Date.now() + SESSION_MAX_AGE * 1000 }));
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=${payload}.${sign(payload)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE}${secure}`);
}
function clearSession(res) {
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}
function isAdmin(req) {
  try {
    const token = parseCookies(req)[SESSION_COOKIE];
    if (!token) return false;
    const [payload, signature] = token.split('.');
    if (!payload || !signature || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(sign(payload)))) return false;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return data.role === 'admin' && data.exp > Date.now();
  } catch (_) { return false; }
}
function requireAdmin(req, res) {
  if (!isAdmin(req)) { fail(res, 401, 'Authentication required. Please log in again.'); return false; }
  return true;
}
function allow(req, res, methods) {
  if (methods.includes(req.method)) return true;
  res.setHeader('Allow', methods.join(', '));
  fail(res, 405, `Method ${req.method} is not allowed.`);
  return false;
}
function normalizePortfolio(row) {
  return { ...row, coverImage: row.cover_image || '', galleryImages: row.gallery_images || [], videoUrl: row.video_url || '', projectDate: row.project_date || '', clientName: row.client_name || '', createdAt: row.created_at, updatedAt: row.updated_at };
}
function normalizeBooking(row) {
  return { ...row, fullName: row.full_name, projectDate: row.project_date || '', preferredContact: row.preferred_contact || '', createdAt: row.created_at, updatedAt: row.updated_at };
}
function portfolioPayload(body) {
  const text = value => typeof value === 'string' ? value.trim() : '';
  const title = text(body.title), description = text(body.description), category = text(body.category);
  if (!title || !description || !category) { const e = new Error('Title, description, and category are required.'); e.status = 400; throw e; }
  return { title, description, category, cover_image: text(body.coverImage), gallery_images: Array.isArray(body.galleryImages) ? body.galleryImages.filter(v => typeof v === 'string') : [], video_url: text(body.videoUrl), project_date: text(body.projectDate) || null, location: text(body.location), client_name: text(body.clientName), featured: Boolean(body.featured), published: Boolean(body.published) };
}
module.exports = { supabase, json, fail, errorMessage, allow, requireAdmin, isAdmin, setSession, clearSession, requireEnv, normalizePortfolio, normalizeBooking, portfolioPayload };
