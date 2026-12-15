const fs = require('fs');
const path = require('path');
const multer = require('multer');
const {
    STATUS_CODES,
    DOCUMENT_CATEGORIES,
    PROPERTY_MEDIA_TYPES,
    PROPERTY_DOCUMENT_TYPES,
} = require('../constants');
const { AppError } = require('../utils');

const DEVELOPER_UPLOAD_DIR = path.join(__dirname, '..', '..', 'public', 'uploads', 'developers');
const PROPERTY_UPLOAD_DIR = path.join(__dirname, '..', '..', 'public', 'uploads', 'properties');
const FACILITY_UPLOAD_DIR = path.join(__dirname, '..', '..', 'public', 'uploads', 'facility-companies');
fs.mkdirSync(DEVELOPER_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(PROPERTY_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(FACILITY_UPLOAD_DIR, { recursive: true });

const DOC_MIME_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const PHOTO_MIME_TYPES = new Set(['image/jpeg', 'image/png']);
const VIDEO_MIME_TYPES = new Set(['video/mp4']);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_MEDIA_FILE_SIZE_BYTES = 40 * 1024 * 1024; // 40 MB for video/360 tours

const createDiskStorage = (uploadDir) =>
    multer.diskStorage({
        destination: (req, file, cb) => cb(null, uploadDir),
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
    storage: createDiskStorage(DEVELOPER_UPLOAD_DIR),
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
}).fields([
    { name: 'gov_id', maxCount: 1 },
    { name: 'reg_certificate', maxCount: 1 },
    { name: 'profile_photo', maxCount: 1 },
]);

const propertyFileFilter = (req, file, cb) => {
    if (file.fieldname === 'media_image') {
        if (!PHOTO_MIME_TYPES.has(file.mimetype)) {
            return cb(new AppError('Property images must be JPG or PNG files', STATUS_CODES.BAD_REQUEST), false);
        }
        return cb(null, true);
    }

    if (file.fieldname === 'media_video' || file.fieldname === 'media_tour_360') {
        if (!VIDEO_MIME_TYPES.has(file.mimetype)) {
            return cb(new AppError('Videos and 360° tours must be MP4 files', STATUS_CODES.BAD_REQUEST), false);
        }
        return cb(null, true);
    }

    if (!DOC_MIME_TYPES.has(file.mimetype)) {
        return cb(new AppError('Files must be PDF, JPG, or PNG', STATUS_CODES.BAD_REQUEST), false);
    }
    cb(null, true);
};

const propertyUpload = multer({
    storage: createDiskStorage(PROPERTY_UPLOAD_DIR),
    fileFilter: propertyFileFilter,
    limits: { fileSize: MAX_MEDIA_FILE_SIZE_BYTES },
}).any();

const facilityDocUpload = multer({
    storage: createDiskStorage(FACILITY_UPLOAD_DIR),
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
}).single('document');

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

const uploadPropertyFiles = (req, res, next) => {
    if (!req.is('multipart/form-data')) {
        return next();
    }

    propertyUpload(req, res, (err) => {
        if (err) return next(err);

        let payload = {};
        try {
            payload = req.body.payload ? JSON.parse(req.body.payload) : {};
        } catch {
            return next(new AppError('Invalid property payload format', STATUS_CODES.BAD_REQUEST));
        }

        const hasConfigs = Array.isArray(payload.configurations);
        const hasMedia = Array.isArray(payload.media);
        const hasDocs = Array.isArray(payload.documents);

        const configurations = hasConfigs ? payload.configurations : [];
        const media = hasMedia ? payload.media : [];
        const documents = hasDocs ? payload.documents : [];
        const validDocTypes = new Set(Object.values(PROPERTY_DOCUMENT_TYPES));

        const mediaTypeByField = {
            media_image: PROPERTY_MEDIA_TYPES.IMAGE,
            media_video: PROPERTY_MEDIA_TYPES.VIDEO,
            media_tour_360: PROPERTY_MEDIA_TYPES.TOUR_360,
        };

        let uploadedConfigFile = false;
        let uploadedMediaFile = false;
        let uploadedDocFile = false;

        for (const file of req.files || []) {
            const fileUrl = `/uploads/properties/${file.filename}`;

            if (file.fieldname.startsWith('floor_plan_')) {
                const idx = Number(file.fieldname.replace('floor_plan_', ''));
                if (Number.isInteger(idx) && configurations[idx]) {
                    configurations[idx].floor_plan_url = fileUrl;
                    uploadedConfigFile = true;
                }
            } else if (mediaTypeByField[file.fieldname]) {
                media.push({
                    media_type: mediaTypeByField[file.fieldname],
                    file_url: fileUrl,
                    display_order: media.length,
                });
                uploadedMediaFile = true;
            } else if (file.fieldname.startsWith('doc_')) {
                const docType = file.fieldname.replace('doc_', '');
                if (validDocTypes.has(docType)) {
                    documents.push({
                        document_type: docType,
                        file_url: fileUrl,
                    });
                    uploadedDocFile = true;
                }
            }
        }

        req.body = {
            ...payload,
            ...(hasConfigs || uploadedConfigFile ? { configurations } : {}),
            ...(hasMedia || uploadedMediaFile ? { media } : {}),
            ...(hasDocs || uploadedDocFile ? { documents } : {}),
        };

        next();
    });
};

const uploadFacilityCompanyFile = (req, res, next) => {
    if (!req.is('multipart/form-data')) {
        return next();
    }

    facilityDocUpload(req, res, (err) => {
        if (err) return next(err);

        if (req.file) {
            req.body.file_url = `/uploads/facility-companies/${req.file.filename}`;
        }

        if (typeof req.body.property_ids === 'string') {
            try {
                req.body.property_ids = JSON.parse(req.body.property_ids);
            } catch {
                req.body.property_ids = req.body.property_ids ? [req.body.property_ids] : [];
            }
        }

        next();
    });
};

module.exports = {
    uploadDeveloperFiles,
    uploadPropertyFiles,
    uploadFacilityCompanyFile,
};
