const { z } = require('zod');
const {
    COMPANY_TYPES,
    DOCUMENT_CATEGORIES,
    GOV_ID_TYPES,
} = require('../constants');

const developerProfileSchema = z
    .object({
        type: z.enum(Object.values(COMPANY_TYPES), {
            error: `Type must be one of: ${Object.values(COMPANY_TYPES).join(', ')}`,
        }),
        company_name: z.string().trim().min(2).max(150).optional().nullable(),
        registration_number: z
            .string()
            .trim()
            .min(2, 'Registration number is required')
            .max(100),
        experience_level: z
            .string()
            .trim()
            .min(1, 'Experience level is required')
            .max(100),
        location: z
            .string()
            .trim()
            .min(2, 'Location is required')
            .max(200),
    })
    .superRefine((data, ctx) => {
        if (data.type === COMPANY_TYPES.COMPANY && !data.company_name) {
            ctx.addIssue({
                code: 'custom',
                path: ['company_name'],
                message: 'Company name is required when type is company',
            });
        }
    });

const fileLocationSchema = z
    .string()
    .trim()
    .min(1, 'file_url is required')
    .refine(
        (val) => val.startsWith('/uploads/') || /^https?:\/\//i.test(val),
        'file_url must be a valid URL or /uploads/ path'
    );

const singleDocumentSchema = z
    .object({
        document_category: z.enum(Object.values(DOCUMENT_CATEGORIES), {
            error: `Document category must be one of: ${Object.values(DOCUMENT_CATEGORIES).join(', ')}`,
        }),
        gov_id_type: z
            .enum(Object.values(GOV_ID_TYPES))
            .optional()
            .nullable(),
        file_url: fileLocationSchema,
    })
    .superRefine((doc, ctx) => {
        if (doc.document_category === DOCUMENT_CATEGORIES.GOV_ID && !doc.gov_id_type) {
            ctx.addIssue({
                code: 'custom',
                path: ['gov_id_type'],
                message: `gov_id_type is required when document_category is ${DOCUMENT_CATEGORIES.GOV_ID}`,
            });
        }
        if (doc.document_category === DOCUMENT_CATEGORIES.REG_CERTIFICATE && doc.gov_id_type) {
            ctx.addIssue({
                code: 'custom',
                path: ['gov_id_type'],
                message: 'gov_id_type must not be provided for registration certificate documents',
            });
        }
    });

const developerDocumentsSchema = z.preprocess(
    (input) => {
        if (input && typeof input === 'object' && !Array.isArray(input) && !('documents' in input)) {
            return { documents: [input] };
        }
        return input;
    },
    z.object({
        documents: z
            .array(singleDocumentSchema)
            .min(1, 'At least one document is required'),
        avatar_url: fileLocationSchema.optional().nullable(),
    })
);

module.exports = {
    developerProfileSchema,
    developerDocumentsSchema,
};
