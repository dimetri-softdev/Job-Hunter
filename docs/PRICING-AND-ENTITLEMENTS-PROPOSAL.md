# Pricing and Entitlements Proposal

Status: Proposal for review — not production configuration
Branch: `audit-and-modernization`
Date: 2026-12-07

## 1. Product decision

The customer-facing offer should have exactly three tiers:

1. Free
2. Paid
3. Premium

The existing application has seven tracked AI features. The Free tier should expose a meaningful, non-zero allowance for all seven rather than displaying allowances for locked features.

## 2. Existing implementation facts

### Current server plan registry

The active backend registry in `main.py` has five internal plan IDs:

| Internal ID | Monthly | Annual | Current feature access |
|---|---:|---:|---|
| basic | R0 | — | Job fit, roadmaps, assistant |
| starter | R29 | R278.40 | Same feature set as basic, higher core allowances |
| standard | R79 | R758.40 | Adds role suggestions, application drafts and interview practice |
| lite | R120 | R1,152 | Adds resume updates and higher allowances |
| premium | R179.99 | R1,727.90 | Unlimited monthly allowance for the seven registered features |

### Existing monthly quotas

| Feature | basic | starter | standard | lite | premium |
|---|---:|---:|---:|---:|---:|
| Job-fit checks | 5 | 10 | 15 | 40 | Unlimited |
| Roadmap generations | 2 | 4 | 5 | 15 | Unlimited |
| Application drafts | 5 | 5 | 15 | 40 | Unlimited |
| Interview practice | 5 | 5 | 15 | 40 | Unlimited |
| Resume updates | 2 | 2 | 5 | 15 | Unlimited |
| Role suggestions | 5 | 5 | 15 | 40 | Unlimited |
| Assistant messages | 30 | 50 | 100 | 250 | Unlimited |

Important: quota values do not equal access. `FEATURE_MINIMUM_PLANS` currently sets:
- job_fit: basic
- roadmap_generation: basic
- assistant_chat: basic
- role_suggestions: standard
- application_drafts: standard
- interview_prep: standard
- resume_updates: lite

Thus, some features have quota values for Basic but are not available to Basic users.

### Additional assistant cap

The assistant also has a separate daily cap of 10 requests in `main.py` (`ASSISTANT_DAILY_MESSAGE_LIMIT`). This applies independently of the monthly `assistant_chat` allowance. Premium's monthly allowance is currently unlimited, but the daily cap still applies unless the user is an administrator or has an active assistant feature grant. This needs to become an explicit, coherent plan policy.

### Billing contracts involved

Plan IDs are embedded in:
- `main.py`: quotas, rank order, minimum plan gates, billing status response and feature reservation.
- `api/schemas/payfast.py`: Pydantic Literal allow-list for checkout and plan changes.
- `api/routes/payfast.py`: checkout, subscription replacement, plan ranking, ITN amount verification and subscription persistence.
- `src/components/dashboard/billing-overview.tsx`: frontend rank map, pricing cards, feature labels and plan descriptions.
- `src/components/dashboard/admin-users-panel.tsx`: admin plan filter and plan display.
- `src/app/api/admin/billing/trials/route.ts`: creates Standard trials.
- `tests/test_billing_plans.py` and `tests/test_payfast_routes.py`: tests encode existing plan names and amounts.

The schema stores plan identifiers as free-form strings in `UserSubscription.plan`, `PayfastCheckout.plan`, and `UserSubscription.scheduledPlan`. No enum migration is currently required just to add new identifiers, but every writer, validator, reader and admin tool must be updated together.

## 3. Recommended three-tier packaging

The following is a product recommendation, not a committed price or final usage limit. It deliberately avoids promising unlimited AI until actual per-feature costs and user usage are measured.

| Capability | Free | Paid | Premium |
|---|---|---|---|
| Application tracking | Included | Included | Included |
| Career profile | Included | Included | Included |
| Learning roadmaps and task tracking | Core access | Higher AI allowance | Highest allowance |
| Job-fit checks | Limited monthly | Higher monthly | Highest monthly |
| Role suggestions | Small monthly allowance | Included, higher allowance | Highest allowance |
| Application and cover-letter drafts | Small monthly allowance | Higher monthly | Highest allowance |
| Interview practice | Small monthly allowance | Higher monthly | Highest allowance |
| Resume updates | Small monthly allowance | Higher monthly | Highest allowance |
| AI assistant | Useful daily and monthly access | Higher daily and monthly access | Highest daily and monthly access |
| Application analytics | Core analytics | Expanded analytics | Full analytics |
| Support | Standard | Standard | Priority response target, only if operationally deliverable |

### Packaging principles

- Free users should be able to access all seven feature categories at least a little.
- Paid should be the best-value plan for active job seekers.
- Premium should add meaningful volume and advanced workflows, not merely a larger number beside every feature.
- Avoid the word "unlimited" for AI calls unless a documented fair-use policy, cost ceiling, abuse protection and provider budget can support it.
- Keep application tracking, saved records, profile data and existing progress accessible even when a subscription expires.
- Make allowances visible in-product, including reset dates and what counts as a use.
- Keep feature grants and administrator bypasses separate from paid tier definitions.

## 4. Pricing hypothesis — not yet approved

Target market: South African students, graduates and early-career job seekers. Affordability matters, but price must cover variable AI costs, payment fees, infrastructure, tax and support.

Initial hypotheses to test after cost analysis:

| Tier | Monthly hypothesis | Annual hypothesis |
|---|---:|---:|
| Free | R0 | R0 |
| Paid | R59–R79 | Equivalent to 10 months |
| Premium | R119–R149 | Equivalent to 10 months |

These are research ranges, not final prices. Do not put them into the checkout registry until unit economics and user willingness-to-pay have been checked.

## 5. Cost and usage analysis required before setting hard quotas

The current usage event model counts requests, not tokens, input size, output size, provider, model, latency or monetary cost. Different AI features may have very different cost profiles. A single "AI request" is not a reliable cost unit.

Before setting final limits:
1. Instrument each AI call with feature key, provider, model, input/output token counts where available, success/failure, duration and estimated provider cost.
2. Keep personal content, prompts, resumes and job descriptions out of billing telemetry.
3. Measure cost per feature and per active user across a representative period.
4. Include failed calls, retries, fallback model use, document processing and provider-specific charges in cost estimates.
5. Calculate gross margin after PayFast/payment costs, infrastructure, tax and operational support.
6. Use these figures to select monthly quotas and prices.
7. Add per-day abuse limits for high-cost endpoints independently of monthly quotas.

The existing assistant daily limit of 10 should be reviewed as part of this design. It currently applies to all non-admin users regardless of subscription tier, in addition to monthly assistant quotas.

## 6. Existing subscriber migration — required safeguards

Do not simply rename existing subscription rows or overwrite plan IDs. The current PayFast flow uses plan IDs and stored amounts for checkout and payment-notification validation.

Recommended compatibility strategy:

1. Introduce canonical new customer-facing plan IDs, e.g. `free`, `paid`, `premium`, while retaining a separate legacy plan registry for historical subscription and notification verification.
2. New checkout and plan-change requests should accept only the new paid IDs (`paid`, `premium`); Free does not require PayFast checkout.
3. Existing subscribers should retain the entitlement and payment terms already confirmed for their current paid period. Do not silently increase their price or reduce their access.
4. Decide a communicated transition path for each legacy cohort before renewal. Do not assume Starter, Standard and Lite are economically or functionally equivalent.
5. Preserve old plan IDs and historical amounts where required to validate recurring PayFast notifications and reconcile existing subscriptions.
6. For any subscription that must move to a new recurring price, use an explicit customer-consented PayFast transition/cancellation-and-new-checkout flow. Never infer consent from a UI update.
7. Map admin trials, scheduled downgrades, cancellation paths, admin filters and audit log action names.
8. Add migration tests for active, canceled, past-due, sandbox, live, pending checkout, scheduled downgrade, failed payment and duplicate ITN scenarios.
9. Keep a rollback path and do not deploy plan changes before test verification.

Potential temporary legacy mapping for display only:
- `basic` -> Free
- `starter`, `standard`, `lite` -> Legacy paid cohorts (do not collapse their stored billing IDs yet)
- `premium` -> Premium legacy cohort

This display mapping is not permission to rewrite existing database values or to change entitlements.

## 7. Implementation order

1. Add a single server-side plan catalogue that distinguishes new sellable plans from legacy plans.
2. Add explicit feature allowances and access for all seven features in Free, Paid and Premium.
3. Separate recurring notification amount validation from new checkout prices.
4. Update checkout schemas to accept only new sellable paid plans.
5. Update rank comparisons and downgrade validation to use the canonical plan catalogue.
6. Update the billing status API to return the three new customer-facing plans plus clearly marked legacy subscription state when necessary.
7. Update billing cards and usage descriptions.
8. Update admin user filters and trial grants.
9. Add regression tests before removing any legacy branch.
10. After the migration window closes and no active subscriptions use legacy plans, remove obsolete compatibility code in a separate release.

## 8. No production changes made by this proposal

This document is planning only. No live prices, PayFast configuration, subscription rows, checkout schema or entitlements have been changed.


## Measurement gate — reaffirmed 2026-12-07

No production AI usage export, provider invoice, payment fee report or infrastructure cost report was available during this modernization pass. Existing feature quota reservations are not sufficient to calculate token-level unit economics. Treat all proposed prices and quota allocations above as hypotheses only.

Before approving pricing, complete the measurement plan in [AI Cost Measurement](./AI-COST-MEASUREMENT.md), reconcile provider invoices to measured usage, and model net revenue after tax/payment fees plus variable infrastructure and support costs. Until then, preserve every existing plan ID, price, recurring amount, quota and customer entitlement.
