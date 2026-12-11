const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const FileAsset = require('../models/FileAsset');

const isServerless = Boolean(process.env.VERCEL);
const uploadsDir = path.join(__dirname, '..', 'uploads');

if (!isServerless && !fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const ALLOWED_MIME_TYPES = {
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  document: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ],
  video: ['video/mp4', 'video/webm', 'video/ogg'],
};

const ALL_ALLOWED = new Set([
  ...ALLOWED_MIME_TYPES.image,
  ...ALLOWED_MIME_TYPES.document,
  ...ALLOWED_MIME_TYPES.video,
]);

const storage = isServerless
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination(_req, _file, cb) {
        cb(null, uploadsDir);
      },
      filename(_req, file, cb) {
        const ext = path.extname(file.originalname).toLowerCase();
        const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
        cb(null, unique);
      },
    });

function createUploader({ allowedCategories = ['image', 'document', 'video'], maxSizeMB = 10 } = {}) {
  const allowedSet = new Set();
  allowedCategories.forEach((cat) => {
    (ALLOWED_MIME_TYPES[cat] || []).forEach((m) => allowedSet.add(m));
  });

  return multer({
    storage,
    limits: { fileSize: maxSizeMB * 1024 * 1024 },
    fileFilter(_req, file, cb) {
      if (!ALL_ALLOWED.has(file.mimetype) || !allowedSet.has(file.mimetype)) {
        const err = new Error(`Unsupported file type (${file.mimetype}).`);
        err.statusCode = 400;
        return cb(err);
      }
      cb(null, true);
    },
  });
}

/**
 * Persists an uploaded Multer file into FileAsset metadata (and buffer in serverless mode).
 */
async function persistUploadedFile(
  file,
  { category = 'general', visibility = 'authenticated', course = null, project = null, uploadedBy = null } = {}
) {
  if (!file) return null;

  const storageType = isServerless || file.buffer ? 'mongodb' : 'local';
  const payload = {
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    category,
    visibility,
    course,
    project,
    uploadedBy,
    storageType,
    localPath: storageType === 'local' ? file.filename : '',
    ...(storageType === 'mongodb' ? { bufferData: file.buffer } : {}),
  };

  return FileAsset.create(payload);
}

module.exports = {
  createUploader,
  persistUploadedFile,
  uploadsDir,
  isServerless,
};
