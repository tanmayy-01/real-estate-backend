const { z } = require('zod');
const {
    PROPERTY_TYPES,
    PROPERTY_LISTING_PURPOSES,
    PROPERTY_LISTING_CATEGORIES,
    PROPERTY_STATUS,
    CITY,
    STATE,
    COUNTRY,
    AMENITIES,
    PROPERTY_MEDIA_TYPES,
    PROPERTY_DOCUMENT_TYPES,
} = require('../constants');

const emptyToNull = (val) => (val === '' || val === undefined ? null : val);

const configItemSchema = z
    .object({
        configuration_name: z.string().trim().min(1, 'Configuration name is required'),
        area_sqft: z.coerce.number().nonnegative().default(0),
        total_units: z.coerce.number().int().nonnegative().default(0),
        available_units: z.coerce.number().int().nonnegative().default(0),
        price: z.coerce.number().nonnegative().default(0),
        floor_plan_url: z.preprocess(
            emptyToNull,
            z.string().trim().min(1).nullable().optional()
        ),
    })
    .refine((c) => c.available_units <= c.total_units, {
        path: ['available_units'],
        message: 'available_units cannot exceed total_units',
    });

const mediaItemSchema = z.object({
    media_type: z.enum(Object.values(PROPERTY_MEDIA_TYPES)),
    file_url: z.string().trim().min(1, 'Media file URL is required'),
    display_order: z.coerce.number().int().nonnegative().default(0),
});

const documentItemSchema = z.object({
    document_type: z.enum(Object.values(PROPERTY_DOCUMENT_TYPES)),
    file_url: z.string().trim().min(1, 'Document file URL is required'),
});

const basePropertySchema = z.object({
    property_name: z.string().trim().min(2, 'Property name is required').max(150),
    property_type: z.enum(Object.values(PROPERTY_TYPES)),
    listing_purpose: z.enum(Object.values(PROPERTY_LISTING_PURPOSES)),
    listing_category: z.enum(Object.values(PROPERTY_LISTING_CATEGORIES)),
    property_status: z.enum(Object.values(PROPERTY_STATUS)),
    city: z.enum(Object.values(CITY)),
    state: z.enum(Object.values(STATE)),
    country: z.enum(Object.values(COUNTRY)),
    locality: z.string().trim().min(1, 'Locality is required').max(150),
    postal_code: z.string().trim().min(2, 'Postal code is required').max(20),
    address: z.string().trim().min(3, 'Address is required'),
    latitude: z.preprocess(
        emptyToNull,
        z.coerce.number().min(-90).max(90).nullable().optional()
    ),
    longitude: z.preprocess(
        emptyToNull,
        z.coerce.number().min(-180).max(180).nullable().optional()
    ),
    total_area: z.coerce.number().positive('Total area must be positive'),
    total_units: z.coerce.number().int().positive('Total units must be a positive integer'),
    num_towers: z.coerce.number().int().nonnegative('Number of towers cannot be negative'),
    num_floors: z.coerce.number().int().positive('Number of floors must be a positive integer'),
    starting_price: z.coerce.number().positive('Starting price must be positive'),
    year_built: z.coerce.number().int().min(1800).max(2100),
    builder_name: z.string().trim().min(2, 'Builder name is required').max(150),
    description: z.string().trim().min(5, 'Description is required'),
    amenities: z.enum(Object.values(AMENITIES)),
});

const createPropertySchema = basePropertySchema.extend({
    configurations: z.array(configItemSchema).optional().default([]),
    media: z.array(mediaItemSchema).optional().default([]),
    documents: z.array(documentItemSchema).optional().default([]),
});

const updatePropertySchema = basePropertySchema
    .partial()
    .extend({
        configurations: z.array(configItemSchema).optional(),
        media: z.array(mediaItemSchema).optional(),
        documents: z.array(documentItemSchema).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: 'At least one field is required to update',
    });

module.exports = {
    configItemSchema,
    mediaItemSchema,
    documentItemSchema,
    createPropertySchema,
    updatePropertySchema,
};
