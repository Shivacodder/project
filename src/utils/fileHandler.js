
const path = require('path');
const multer = require('multer');
const { uploadDir } = require('../config/appConfig');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), uploadDir));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/\s+/g, '_');
    cb(null, `${base}_${Date.now()}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  const ok = /\.(png|jpg|jpeg|gif|pdf)$/i.test(file.originalname);
  if (!ok) return cb(new Error('Only images and PDFs are allowed'));
  cb(null, true);
}

const upload = multer({ storage, fileFilter });

module.exports = { upload };
