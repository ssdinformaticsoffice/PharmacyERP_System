# Super Admin Backend (Pharmora ERP)

Base path: `/api/super-admin`
Auth: `Authorization: Bearer <jwt>` (superadmin role)

## Auth
- POST `/auth/create` (one-time) `{ name, email, phone, password }`
- POST `/auth/login` `{ email, password }` -> `{ token, superAdmin }`
- GET `/auth/profile` -> `{ superAdmin, profile }`
- PATCH `/auth/profile` `{ fullName?, name?, email?, mobile?, phone?, gender?, avatar? }`
- POST/PATCH `/auth/change-password` `{ currentPassword, newPassword, confirmPassword }`

Legacy aliases kept: `/create`, `/login`, `/profile`

## Dashboard / Reports
- GET `/dashboard/stats`
- GET `/dashboard/overview` (charts + recent tenants/payments/audit)
- GET `/reports/summary`
- GET `/stats` (legacy)

## Tenants (Pharmacies)
- GET `/pharmacies?status=&search=&plan=`
- POST `/pharmacies` `{ name, owner, email, phone?, city?, plan?, branches?, status? }`
- GET `/pharmacies/:id`
- PATCH `/pharmacies/:id/status` `{ status: active|suspended|expired|pending_payment|draft }`

## Subscriptions / Payments
- GET `/subscriptions?status=&plan=&search=`
- PATCH `/subscriptions/:pharmacyId/status` `{ status }`
- POST `/subscriptions/:pharmacyId/extend` `{ days, plan? }`
- POST `/pharmacies/:id/extend-subscription` (legacy) `{ days, plan? }`
- GET `/payments?paymentStatus=&plan=&search=`
- PATCH `/payments/:id/status` `{ status: Paid|Pending|Failed }`

## Plans
- GET `/plans?active=true`
- POST `/plans`
- PATCH `/plans/:id`
- DELETE `/plans/:id`

## Platform Users (Pharmacy Admins)
- GET `/users/summary`
- GET `/users?search=&isActive=`
- POST `/users` `{ name, email, role?, tenant? }`
- GET `/users/:id`
- PATCH `/users/:id/status` `{ isActive: boolean }`

## Settings / Audit
- GET `/settings`
- PATCH `/settings`
- GET `/audit-logs?limit=50`

## Notes
- Super admin module is isolated in `Backend/superadmin/` (routes/controllers/models/utils).
- Existing auth middleware reused: `Backend/middlewares/superAdminAuth.middleware.js`.
- Dev bootstrap: when DB has no Super Admin, `POST /auth/login` with `DEV_SUPER_ADMIN_EMAIL` / `DEV_SUPER_ADMIN_PASSWORD` (default `admin@pharmasmart.io` / `admin123`) creates the singleton automatically unless `NODE_ENV=production` or `ALLOW_DEV_SUPER_ADMIN_BOOTSTRAP=false`.
