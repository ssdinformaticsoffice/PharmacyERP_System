# Super Admin Backend (Pharmora ERP)

Base path: `/api/super-admin`
Auth: `Authorization: Bearer <jwt>` (superadmin role)

## Auth
- POST `/auth/create` (one-time) `{ name, email, phone, password }`
- POST `/auth/login` `{ email, password }` -> `{ token, superAdmin }`
- GET `/auth/profile`
- PATCH `/auth/profile` `{ name?, phone? }`

Legacy aliases kept: `/create`, `/login`, `/profile`

## Dashboard / Reports
- GET `/dashboard/stats`
- GET `/dashboard/overview` (charts + recent tenants/payments/audit)
- GET `/reports/summary`
- GET `/stats` (legacy)

## Tenants (Pharmacies)
- GET `/pharmacies?status=&search=&plan=`
- GET `/pharmacies/:id`
- PATCH `/pharmacies/:id/status` `{ status: active|suspended|expired|pending_payment|draft }`

## Subscriptions / Payments
- GET `/subscriptions?status=&plan=&search=`
- PATCH `/subscriptions/:pharmacyId/status` `{ status }`
- POST `/subscriptions/:pharmacyId/extend` `{ days, plan? }`
- POST `/pharmacies/:id/extend-subscription` (legacy) `{ days, plan? }`
- GET `/payments?paymentStatus=&plan=&search=`

## Plans
- GET `/plans?active=true`
- POST `/plans`
- PATCH `/plans/:id`
- DELETE `/plans/:id`

## Platform Users (Pharmacy Admins)
- GET `/users/summary`
- GET `/users?search=&isActive=`
- GET `/users/:id`
- PATCH `/users/:id/status` `{ isActive: boolean }`

## Settings / Audit
- GET `/settings`
- PATCH `/settings`
- GET `/audit-logs?limit=50`

## Notes
- Super admin module is isolated in `Backend/superadmin/` (routes/controllers/models/utils).
- Existing auth middleware reused: `Backend/middlewares/superAdminAuth.middleware.js`.
- No SuperAdmin frontend connection changes made.
