# Real Estate Backend

REST API built with **Node.js**, **Express**, **Sequelize (MySQL)**, **Zod**, **Express Session**, **Nodemailer**.

## Quick Start

```bash
npm install
npx sequelize-cli db:migrate --config src/config/config.json --migrations-path src/migrations --models-path src/models
npx sequelize-cli db:seed:all --config src/config/config.json --seeders-path src/seeders --models-path src/models
npm run dev
```

**Env vars (`.env`):** `PORT`, `SESSION_SECRET`, `SESSION_MAX_AGE_MS`, `OTP_EXPIRY_MINUTES`, optional `SMTP_*` (Ethereal fallback in dev).

---

## API Reference (`/api/v1`)

All responses use: `{ success, message, data, error }`.

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/info` | Public | Health check |
| `POST` | `/api/v1/auth/signup` | Public | Step 1: Register user & send email OTP |
| `POST` | `/api/v1/auth/login` | Public | Authenticate & create server session |
| `POST` | `/api/v1/auth/logout` | Public | Destroy active session |
| `POST` | `/api/v1/auth/verify-otp` | Public | Step 2: Verify OTP & start session |
| `POST` | `/api/v1/auth/resend-otp` | Public | Resend verification / reset OTP |
| `POST` | `/api/v1/auth/reset-password` | Public / Reset Session | Reset password after OTP verification |
| `POST` | `/api/v1/developers/profile` | Session (`developer`) | Step 3: Save developer professional info |
| `POST` | `/api/v1/developers/documents` | Session (`developer`) | Step 4: Save/upload verification document |
| `GET` | `/api/v1/developers/onboarding-status` | Session (`developer`) | Get developer onboarding progress |
| `POST` | `/api/v1/properties` | Session (`developer`) | Create a property listing |
| `GET` | `/api/v1/properties/all-properties` | Session (`developer`) | List all properties |
| `GET` | `/api/v1/properties/:id` | Session (`developer`) | Get a single property by ID |
| `PATCH` / `PUT` | `/api/v1/properties/:id` | Session (`developer`) | Update an owned property |
| `DELETE` | `/api/v1/properties/:id` | Session (`developer`) | Delete an owned property |

---

### Request Payloads

**1. `POST /api/v1/auth/signup`**
```json
{
  "full_name": "Tanmay Builders",
  "email": "developer@example.com",
  "phone_number": "+919876543210",
  "password": "Password123",
  "confirm_password": "Password123",
  "role": "developer",
  "is_privacy_accepted": true
}
```
> `role`: `"buyer"` | `"agent"` | `"developer"`

**2. `POST /api/v1/auth/login`**
```json
{
  "email": "developer@example.com",
  "password": "Password123"
}
```
> Provide either `email` or `phone_number` along with `password`. Returns `{ user, next_step }` and sets session cookie `connect.sid`.

**3. `POST /api/v1/auth/verify-otp`** *(and `/resend-otp` without `otp`)*
```json
{
  "email": "developer@example.com",
  "otp": "123456"
}
```
> Returns `{ user, next_step }` (or `{ email, purpose, next_step: "reset_password" }` for `password_reset`).

**4. `POST /api/v1/auth/reset-password`**
```json
{
  "email": "developer@example.com",
  "otp": "123456",
  "new_password": "NewPassword123",
  "confirm_password": "NewPassword123"
}
```

**3. `POST /api/v1/developers/profile`**
```json
{
  "type": "company",
  "company_name": "Tanmay Infra Pvt Ltd",
  "registration_number": "RERA-2026-001",
  "experience_level": "10 years",
  "location": "Mumbai"
}
```
> `type`: `"individual"` | `"company"` (`company_name` required when `"company"`).

**4. `POST /api/v1/developers/documents`**
- **JSON (`application/json`):**
```json
{
  "document_category": "gov_id",
  "gov_id_type": "pan",
  "file_url": "https://res.cloudinary.com/demo/image/upload/pan.pdf"
}
```