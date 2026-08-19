const crypto = require('crypto');
const formidable = require('formidable');
const fs = require('fs/promises');
const path = require('path');
const { allow, requireAdmin, supabase, json, fail, errorMessage } = require('./_lib/server');
const MAX_BYTES = 4 * 1024 * 1024;
const TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
module.exports = async (req, res) => {
  if (!allow(req, res, ['POST'])) return;
  if (!requireAdmin(req, res)) return;
  let tempFile, storagePath;
  try {
    const form = formidable.default ? formidable.default({ maxFiles: 1, maxFileSize: MAX_BYTES, filter: ({ mimetype }) => TYPES.has(mimetype) }) : formidable({ maxFiles: 1, maxFileSize: MAX_BYTES, filter: ({ mimetype }) => TYPES.has(mimetype) });
    const [, files] = await form.parse(req);
    const file = (files.file || [])[0];
    if (!file) return fail(res, 400, 'Choose a supported image (JPEG, PNG, WebP, or GIF) no larger than 4 MB.');
    tempFile = file.filepath;
    if (!TYPES.has(file.mimetype)) return fail(res, 415, 'Unsupported file type. Use JPEG, PNG, WebP, or GIF.');
    if (file.size > MAX_BYTES) return fail(res, 413, 'File-size error: images must be 4 MB or smaller.');
    const extension = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' })[file.mimetype];
    storagePath = `portfolio/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${extension}`;
    const contents = await fs.readFile(tempFile);
    const db = supabase();
    const { error: uploadError } = await db.storage.from('shunkpa-media').upload(storagePath, contents, { contentType: file.mimetype, upsert: false });
    if (uploadError) throw uploadError;
    const { data: publicUrl } = db.storage.from('shunkpa-media').getPublicUrl(storagePath);
    const { data: media, error: mediaError } = await db.from('media').insert({ path: storagePath, url: publicUrl.publicUrl, name: file.originalFilename || storagePath, mime_type: file.mimetype, size_bytes: file.size }).select().single();
    if (mediaError) { await db.storage.from('shunkpa-media').remove([storagePath]); throw mediaError; }
    return json(res, 201, { url: publicUrl.publicUrl, path: storagePath, mediaId: media.id });
  } catch (error) {
    const status = error && (error.code === 1009 || /maxFileSize/i.test(error.message)) ? 413 : 500;
    return fail(res, status, status === 413 ? 'File-size error: images must be 4 MB or smaller.' : errorMessage(error), error);
  } finally { if (tempFile) fs.unlink(tempFile).catch(() => {}); }
};

module.exports.config = { api: { bodyParser: false } };
