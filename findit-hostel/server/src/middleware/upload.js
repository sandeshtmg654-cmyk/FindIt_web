const fs = require("fs");
const path = require("path");
const multer = require("multer");

const UPLOAD_ROOT = path.join(__dirname, "..", "..", "uploads");
const ALLOWED_TYPES = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
const MAX_SIZE = 2 * 1024 * 1024;

function makeUploader(folder) {
  const dir = path.join(UPLOAD_ROOT, folder);
  fs.mkdirSync(dir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename: (req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, unique + ALLOWED_TYPES[file.mimetype]);
    },
  });

  const fileFilter = (req, file, cb) => {
    if (ALLOWED_TYPES[file.mimetype]) return cb(null, true);
    const err = new Error("Only JPG, PNG or WEBP images are allowed.");
    err.code = "INVALID_FILE_TYPE";
    cb(err);
  };

  return multer({ storage, fileFilter, limits: { fileSize: MAX_SIZE } });
}

const avatarUpload = makeUploader("avatars");
const postUpload = makeUploader("posts");


function removeFile(publicPath) {
  if (!publicPath) return;
  const full = path.join(UPLOAD_ROOT, "..", publicPath);
  fs.unlink(full, () => {});
}

module.exports = { avatarUpload, postUpload, removeFile };