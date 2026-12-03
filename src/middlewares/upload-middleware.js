const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { STATUS_CODES, DOCUMENT_CATEGORIES } = require('../constants');
const { AppError } = require('../utils');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'public', 'uploads', 'developers');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const DOC_MIME_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const PHOTO_MIME_TYPES = new Set(['image/jpeg', 'image/png']);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
        cb(null, `${unique}${ext}`);
    },
});

const fileFilter = (req, file, cb) => {
    const allowed = file.fieldname === 'profile_photo' ? PHOTO_MIME_TYPES : DOC_MIME_TYPES;
    if (!allowed.has(file.mimetype)) {
        const msg =
            file.fieldname === 'profile_photo'
                ? 'Profile photo must be a JPG or PNG image'
                : 'Documents must be PDF, JPG, or PNG files';
        return cb(new AppError(msg, STATUS_CODES.BAD_REQUEST), false);
    }
    cb(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
}).fields([
    { name: 'gov_id', maxCount: 1 },
    { name: 'reg_certificate', maxCount: 1 },
    { name: 'profile_photo', maxCount: 1 },
]);

const uploadDeveloperFiles = (req, res, next) => {
    if (!req.is('multipart/form-data')) {
        return next();
    }

    upload(req, res, (err) => {
        if (err) return next(err);

        const docs = [];
        if (req.files?.gov_id?.[0]) {
            docs.push({
                document_category: DOCUMENT_CATEGORIES.GOV_ID,
                gov_id_type: req.body.gov_id_type || null,
                file_url: `/uploads/developers/${req.files.gov_id[0].filename}`,
            });
        }
        if (req.files?.reg_certificate?.[0]) {
            docs.push({
                document_category: DOCUMENT_CATEGORIES.REG_CERTIFICATE,
                gov_id_type: null,
                file_url: `/uploads/developers/${req.files.reg_certificate[0].filename}`,
            });
        }

        if (docs.length > 0) {
            req.body.documents = docs;
        }
        if (req.files?.profile_photo?.[0]) {
            req.body.avatar_url = `/uploads/developers/${req.files.profile_photo[0].filename}`;
        }

        next();
    });
};

module.exports = {
    uploadDeveloperFiles,
};
