const { z } = require('zod');
const {
    FACILITY_COMPANIES_STATUS,
    FACILITY_COMPANIES_DOCUMENT_TYPES,
} = require('../constants');

const baseFacilityCompanySchema = z.object({
    company_name: z.string().trim().min(2, 'Company name is required').max(150),
    contact_person: z.string().trim().optional(),
    email: z.string().trim().email('Invalid email address').optional(),
    phone_number: z
        .string()
        .trim()
        .regex(/^\d{10}$/, 'Phone number must be 10 digits')
        .optional(),
    address: z.string().trim().optional(),
    scope_of_work: z.string().trim().optional(),
    status: z.enum(Object.values(FACILITY_COMPANIES_STATUS)).optional(),
});

const createFacilityCompanySchema = baseFacilityCompanySchema.extend({
    property_ids: z.array(z.coerce.number().int().positive()).optional().default([]),
    contract_start_date: z.coerce.date().optional(),
    contract_end_date: z.coerce.date().optional(),
    document_type: z.enum(Object.values(FACILITY_COMPANIES_DOCUMENT_TYPES)).optional(),
    file_url: z.string().trim().min(1).optional(),
});

const updateFacilityCompanySchema = baseFacilityCompanySchema
    .partial()
    .extend({
        property_ids: z.array(z.coerce.number().int().positive()).optional(),
        contract_start_date: z.coerce.date().optional(),
        contract_end_date: z.coerce.date().optional(),
        document_type: z.enum(Object.values(FACILITY_COMPANIES_DOCUMENT_TYPES)).optional(),
        file_url: z.string().trim().min(1).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: 'At least one field is required to update',
    });

module.exports = {
    createFacilityCompanySchema,
    updateFacilityCompanySchema,
};
