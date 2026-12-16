const { z } = require('zod');
const { USER_ROLES, OTP_PURPOSES } = require('../constants');

const ALLOWED_SIGNUP_ROLES = [
    USER_ROLES.BUYER,
    USER_ROLES.AGENT,
    USER_ROLES.DEVELOPER,
];

const emailSchema = z
    .string()
    .trim()
    .toLowerCase()
    .email('Invalid email address');

const phoneSchema = z
    .string()
    .trim()
    .regex(/^[0-9]{10}$/, 'Invalid phone number format');

const passwordSchema = z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters');

const otpSchema = z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'OTP must be a 6-digit numeric code');

const emptyToUndefined = (val) =>
    typeof val === 'string' && val.trim() === '' ? undefined : val;

const signupSchema = z
    .object({
        full_name: z
            .string()
            .trim()
            .min(2, 'Full name must be at least 2 characters')
            .max(100, 'Full name must be at most 100 characters'),
        email: emailSchema,
        phone_number: phoneSchema,
        password: passwordSchema,
        confirm_password: z
            .string()
            .min(1, 'Confirm password is required'),
        role: z.preprocess(
            (val) => (typeof val === 'string' ? val.trim().toLowerCase() : val),
            z.enum(ALLOWED_SIGNUP_ROLES, {
                error: `Role must be one of: ${ALLOWED_SIGNUP_ROLES.join(', ')}`,
            })
        ),
        is_privacy_accepted: z.boolean().optional().default(false),
    })
    .refine((data) => data.password === data.confirm_password, {
        path: ['confirm_password'],
        message: 'Password and confirm password do not match',
    });

const verifyOtpSchema = z.object({
    email: emailSchema,
    otp: otpSchema,
    purpose: z
        .enum(Object.values(OTP_PURPOSES))
        .optional()
        .default(OTP_PURPOSES.EMAIL_VERIFICATION),
});

const resendOtpSchema = z.object({
    email: emailSchema,
    purpose: z
        .enum(Object.values(OTP_PURPOSES))
        .optional()
        .default(OTP_PURPOSES.EMAIL_VERIFICATION),
});

const loginSchema = z
    .object({
        email: z.preprocess(emptyToUndefined, emailSchema.optional()),
        phone_number: z.preprocess(emptyToUndefined, phoneSchema.optional()),
        password: z.string().min(1, 'Password is required'),
    })
    .refine((data) => Boolean(data.email || data.phone_number), {
        path: ['email'],
        message: 'Either email or phone_number is required',
    });

const resetPasswordSchema = z
    .object({
        email: z.preprocess(emptyToUndefined, emailSchema.optional()),
        otp: z.preprocess(emptyToUndefined, otpSchema.optional()),
        new_password: passwordSchema,
        confirm_password: z
            .string()
            .min(1, 'Confirm password is required'),
    })
    .refine((data) => data.new_password === data.confirm_password, {
        path: ['confirm_password'],
        message: 'New password and confirm password do not match',
    });

const updateProfileSchema = z.object({
    full_name: z
        .string()
        .trim()
        .min(2, 'Full name must be at least 2 characters')
        .max(120, 'Full name must be at most 120 characters'),
    email: emailSchema,
    phone_number: phoneSchema,
    avatar_url: z.preprocess(emptyToUndefined, z.string().trim().optional()),
});

const changePasswordSchema = z
    .object({
        current_password: z.string().min(1, 'Current password is required'),
        new_password: passwordSchema,
        confirm_password: z
            .string()
            .min(1, 'Confirm password is required'),
    })
    .refine((data) => data.new_password === data.confirm_password, {
        path: ['confirm_password'],
        message: 'New password and confirm password do not match',
    });

module.exports = {
    signupSchema,
    verifyOtpSchema,
    resendOtpSchema,
    loginSchema,
    resetPasswordSchema,
    updateProfileSchema,
    changePasswordSchema,
};
