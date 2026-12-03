import multer from 'multer';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

// Use memoryStorage so uploaded source documents are never permanently stored on disk
const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    const err = new Error(
      'Unsupported file type. Please upload a JPG, JPEG, PNG, WEBP image or a PDF document.'
    );
    err.statusCode = 400;
    return cb(err, false);
  }
  cb(null, true);
}

export const uploadRecordMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});
