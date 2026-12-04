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
} = require('../constants');

const createPropertySchema = z.object({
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
    latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
    longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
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

const updatePropertySchema = createPropertySchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        message: 'At least one field is required to update',
    });

module.exports = {
    createPropertySchema,
    updatePropertySchema,
};
