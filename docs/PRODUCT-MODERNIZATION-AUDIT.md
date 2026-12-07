# Product Modernization Audit

Date: 2026-12-07
Repository: `dimetri-softdev/Job-Hunter`
Audited branch: `master`
Working branch: `audit-and-modernization`

## Executive summary

The project is an established Next.js + FastAPI application with meaningful existing functionality. Modernization should be incremental. Do not replace authentication, the database, the AI service layer, or PayFast as part of a visual redesign.

The first implementation branch has been created from `master`. This audit is documentation only; no production branch or live deployment has been changed.

## Confirmed architecture

- Web application: Next.js 16.2.12, React 19.2.4, TypeScript 5.
- Styling: Tailwind CSS 4; the global stylesheet and key layouts currently set dark backgrounds and light text directly.
- Backend: Python FastAPI, with a substantial root `main.py` and modular routes under `api/routes/`.
- Data: PostgreSQL accessed through Prisma 7; schema and migration history are under `prisma/`.
- Authentication: Supabase Auth is the active implementation in `src/context/AuthContext.tsx` and `src/lib/supabase.ts`. The backend validates Supabase bearer tokens against Supabase Auth.
- AI dependencies: Google GenAI and OpenAI are present in the web package; the Python service initializes Gemini and Groq clients.
- Payments: PayFast subscription checkout, notification validation, cancellation and plan changes are implemented in `api/routes/payfast.py`; the web billing page consumes the API.
- Tests: Python billing and PayFast tests exist under `tests/`.

## Findings and risks

### 1. Product and plan model is more complex than the requested three tiers

The backend currently defines five plan identifiers:
- `basic` (no checkout price; default/basic access in the billing logic)
- `starter` (R29/month; R278.40/year)
- `standard` (R79/month; R758.40/year)
- `lite` (R120/month; R1,152/year)
- `premium` (R179.99/month; R1,727.90/year)

The current usage model tracks seven AI features: job-fit checks, roadmap generations, role suggestions, application drafts, interview practice, resume updates and assistant chat. The current feature limits are maintained in `main.py`; feature gates and the checkout prices must be treated as one coordinated contract.

The requested commercial model is Free, Paid and Premium. No replacement prices have been approved. Do not change production prices, plan IDs, subscription records or payment behavior until the replacement feature matrix, migration mapping and pricing are reviewed.

### 2. Billing has important existing safety behavior

The current PayFast implementation includes sandbox/live separation, signed checkout fields, verified notifications, subscription environment provenance, cancellation processing and scheduled plan changes. Keep live payment mode disabled during development. Any pricing refactor must preserve provider validation and must never grant access based only on the browser return URL.

### 3. Authentication documentation is inconsistent

The README contains Clerk references and setup instructions, but the active browser auth context and Supabase client use Supabase Auth. The FastAPI service also validates Supabase access tokens. Clerk is present as a package dependency, but the inspected active auth files do not use it. Confirm whether Clerk is legacy before removing dependencies or editing documentation.

### 4. Theme support is not currently implemented as a theme system

The inspected global stylesheet, root layout, dashboard layout, header and public homepage hard-code dark palette values. No theme provider or theme preference implementation was found in those inspected files. Introduce semantic design tokens and a persisted light/dark/system preference; do not build duplicate page implementations.

### 5. Repository hygiene needs attention

The root tree contains a committed `dev.db`, Python `__pycache__` artifacts, and `hs_err_pid14556.log`. The current `.gitignore` does not ignore these patterns. Inspect whether the database contains real or sensitive data before any history cleanup. Do not print, copy or expose database contents. Add ignore rules in a separate reviewed change; removing already tracked files requires an explicit, deliberate cleanup plan.

### 6. Keep the existing product capabilities

The repository includes application tracking, analytics, career/application profiles, roadmaps, proof tasks, resume updates, cover-letter drafting, interview practice, an assistant, feedback, admin controls, reminders and billing. These are existing product assets and should be preserved while improving navigation, clarity and visual consistency.

## Proposed phased implementation

### Phase 1 — Complete audit and safety baseline
- Map public and authenticated routes and their components.
- Trace feature access from frontend request to backend entitlement checks.
- Review authentication, admin authorization, AI provider calls and billing tests.
- Inspect repository hygiene without exposing database contents.
- Record a baseline of current tests and build status where execution access is available.

### Phase 2 — Brand system
- Select a distinctive name only after domain, social-handle and trademark screening.
- Keep internal database identifiers and existing URLs stable during the first brand rollout.
- Centralize product name, metadata, logo and social assets.

### Phase 3 — UI/UX and themes
- Establish semantic colour, typography, spacing, border and surface tokens.
- Add light, dark and system theme selection with persistence.
- Update shared shell components first, then public pages and dashboard pages.
- Validate keyboard focus, contrast, responsive behavior and reduced motion.

### Phase 4 — Three-tier packaging and pricing
- Design a useful Free tier with application tracking, core planning and meaningful entry-level AI access.
- Define Paid and Premium by measurable monthly AI allowances and advanced workflows.
- Estimate provider costs and contribution margin before setting ZAR prices.
- Map existing plan IDs and active subscribers to the new tiers without losing entitlements or payment history.
- Add server-side entitlements and regression tests before exposing new checkout options.

### Phase 5 — Launch and marketing
- Prepare reusable, truthful product-demo content.
- Repurpose approved original videos across TikTok, Instagram, Facebook, X and Reddit with platform-appropriate copy.
- Track registrations, activation, retention and paid conversion rather than post volume alone.

## Guardrails

1. Work only on `audit-and-modernization` until reviewed.
2. Do not commit secrets, environment files, database contents or user data.
3. Do not switch PayFast to live mode or initiate real charges.
4. Do not alter production plan IDs, subscription rows or migration history without a reviewed migration plan.
5. Preserve user accounts and all existing job-search data.
6. Run available lint, build and backend tests before opening a pull request.
7. Do not claim tests passed unless they were actually executed.

## Immediate next files to review

- `src/app/page.tsx`
- `src/app/globals.css`
- `src/app/layout.tsx`
- `src/app/(dashboard)/layout.tsx`
- `src/components/dashboard/billing-overview.tsx`
- `main.py` (billing plan constants and entitlement checks)
- `api/routes/payfast.py`
- `tests/test_billing_plans.py`
- `tests/test_payfast_routes.py`
- `prisma/schema.prisma` and billing migrations
