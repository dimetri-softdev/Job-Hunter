# API Rate Limiting

JobHunter uses PostgreSQL-backed fixed-window counters for API abuse protection. The counters are shared across FastAPI instances, so a restart or additional Render instance does not reset the limits.

## Initial limits

| Scope | Limit | Window |
|---|---:|---:|
| Public AI assistant | 10 requests per client IP | 1 hour |
| Signed-in AI generation endpoints | 12 requests per account | 1 minute |
| AI document-upload endpoints | 3 uploads per account | 10 minutes |
| Feedback submissions | 3 submissions per account | 1 hour |
| Authenticated billing actions | 10 actions per account | 1 hour |

These are request-abuse controls, not subscription entitlements. Existing monthly plan allowances and the signed-in assistant daily allowance remain unchanged.

A rejected request returns HTTP 429 and a `Retry-After` header. User and IP keys are SHA-256 hashed before storage. Expired buckets are removed opportunistically after every 100 accepted rate-limit checks.

## Payment and internal callbacks

The PayFast ITN notification endpoint and the secret-protected internal cancellation/reminder jobs are deliberately excluded from user-facing rate limits. PayFast notifications continue to rely on their existing signature, payload, and provider validation.

## Production migration

The new backend expects the `ApiRateLimitBucket` table to exist before rate-limited routes are used.

Before deploying the updated FastAPI backend, apply the additive Prisma migration using the same production `DATABASE_URL` as the application:

```bash
npx prisma migrate deploy
```

Run this from the Node service environment or another trusted environment with the production database connection configured. Do not paste the database URL into source control, chat, or logs. The migration only creates the rate-limit table and its indexes; it does not alter existing user, application, subscription, or payment records.

After the migration succeeds, deploy the backend and frontend normally.
