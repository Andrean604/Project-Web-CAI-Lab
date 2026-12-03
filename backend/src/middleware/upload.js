// Taruh di: backend/src/middleware/upload.js (ganti)
// Gambar diunggah ke Supabase Storage (bucket publik), bukan ke folder backend/uploads.
// Database hanya menyimpan URL publik gambar. Tidak butuh paket tambahan (memakai fetch bawaan Node 18+).
//
// .env backend yang dibutuhkan:
//   SUPABASE_URL=https://PROJECTREF.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY=...   (Secret key "sb_secret_..." atau service_role lama; RAHASIA, jangan masuk GitHub/frontend)
//   SUPABASE_BUCKET=lab-uploads     (opsional, default lab-uploads)
const multer = require('multer');
const crypto = require('crypto');
const path = require('path');

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const BUCKET = process.env.SUPABASE_BUCKET || 'lab-uploads';

// Secret key baru (sb_secret_...) bukan JWT: kirim hanya lewat header apikey.
// Key lama (service_role, berbentuk JWT "eyJ...") dikirim juga sebagai Bearer.
const authHeaders = () =>
  SERVICE_KEY.startsWith('eyJ')
    ? { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` }
    : { apikey: SERVICE_KEY };

const allowed = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const publicPrefix = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.warn('[upload] SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum diisi di .env, upload gambar akan gagal.');
}

// Berkas ditahan di memori dulu (maks 5 MB per file), lalu diteruskan ke Supabase
const parser = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (allowed[file.mimetype]) return cb(null, true);
    cb(new Error('Only JPG, PNG, or WebP images are allowed'));
  },
});

async function putToStorage(file) {
  // Nama file acak: nama asli dari pengguna tidak pernah dipakai
  const name = `${crypto.randomUUID()}${allowed[file.mimetype]}`;
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${name}`, {
    method: 'POST',
    headers: {
      ...authHeaders(),
      'Content-Type': file.mimetype,
      'x-upsert': 'false',
    },
    body: file.buffer,
  });
  if (!res.ok) {
    let detail = '';
    try {
      detail = (await res.json()).message || '';
    } catch (e) {}
    throw new Error(`Upload to storage failed (${res.status}) ${detail}`.trim());
  }
  file.filename = name;
  file.url = `${publicPrefix}${name}`; // alamat publik yang disimpan ke database
}

// url publik -> hapus berkasnya dari bucket. Aman dipanggil tanpa await.
function removeUploadedFile(url) {
  if (!url || !url.startsWith(publicPrefix)) return; // URL lama ("/uploads/...") diabaikan
  const name = url.slice(publicPrefix.length);
  fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${name}`, {
    method: 'DELETE',
    headers: authHeaders(),
  }).catch(() => {});
}

// Setelah multer membaca berkas, unggah semuanya. Kalau ada yang gagal, yang sudah naik dihapus lagi.
function withStorage(handler) {
  return (req, res, next) => {
    handler(req, res, async (err) => {
      if (err) return next(err);
      const files = req.files || (req.file ? [req.file] : []);
      try {
        for (const f of files) await putToStorage(f);
        next();
      } catch (e) {
        files.forEach((f) => f.url && removeUploadedFile(f.url));
        next(e);
      }
    });
  };
}

const upload = {
  single: (field) => withStorage(parser.single(field)),
  array: (field, max) => withStorage(parser.array(field, max)),
};

// Dipertahankan hanya supaya server.js lama (app.use('/uploads', express.static(uploadDir))) tetap jalan
// dan foto lama di folder backend/uploads, kalau masih ada, tetap bisa dibuka. Gambar baru ada di Supabase.
const uploadDir = path.join(__dirname, '..', '..', 'uploads');

module.exports = { upload, uploadDir, removeUploadedFile };
