const { z } = require("zod");
const { USER_ROLES, STAFF_STATUS } = require("../constants");

const baseStaffSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  phone_number: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Phone number must be 10 digits"),
  staff_role: z.enum(Object.values(USER_ROLES)).optional().default(USER_ROLES.AGENT),
  can_manage_properties: z.boolean().optional(),
  can_manage_crm: z.boolean().optional(),
  can_track_payments: z.boolean().optional(),
  can_manage_marketing: z.boolean().optional(),
  can_manage_facility: z.boolean().optional(),
});

const createStaffSchema = baseStaffSchema;

const updateStaffSchema = baseStaffSchema
  .omit({ staff_role: true })
  .extend({
    staff_role: z.enum(Object.values(USER_ROLES)).optional(),
    status: z.enum(Object.values(STAFF_STATUS)).optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update",
  });

const assignStaffPropertiesSchema = z.object({
  property_ids: z.array(z.coerce.number().int().positive()),
});

module.exports = {
  createStaffSchema,
  updateStaffSchema,
  assignStaffPropertiesSchema,
};
