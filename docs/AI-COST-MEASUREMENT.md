# AI usage and cost measurement plan

Status: Required before approving new prices or unlimited quotas

## Current evidence boundary
The repository contains feature-level monthly quota reservations in `BillingUsageEvent`, but those counts are not a complete provider-cost ledger. They do not by themselves establish token consumption, provider/model cost, retry cost, latency, or per-feature gross margin. No production provider invoices or usage export was available during this code review. Therefore no price change is justified by measured unit economics yet.

## Required event fields
Record one event per provider attempt, linked to the feature-level usage reservation where possible:
- opaque event ID and feature key
- provider and model identifier
- request start and completion timestamps
- outcome: success, provider error, timeout, or rejected
- input and output token counts when the provider returns them
- cached input tokens where reported
- provider-reported cost where available; otherwise a versioned rate-card estimate
- retry number and whether the attempt was a fallback model
- request correlation ID

Do not store prompts, completions, CV text, job descriptions, email addresses, user names, access tokens, or other personal content in cost telemetry. Associate events to a user only through an access-controlled internal identifier if per-account abuse analysis is required. Define retention and access policies before collecting it.

## Measurement definitions
- Cost per successful feature action = total provider cost for all attempts / successful feature actions.
- Cost per active paid account = provider cost attributed to paid accounts / active paid accounts in the period.
- Gross contribution = net subscription revenue excluding tax and payment fees, less provider cost and variable infrastructure cost.
- Retry overhead = provider cost of failed/retried attempts / total provider cost.
- Quota utilization = successful billable feature actions / included monthly allowance.

Use the actual provider invoice and the provider's current rate card. Keep rate-card version and currency with each estimate. Convert currencies using the booked exchange rate for the billing period, not a guessed spot rate.

## Minimum observation window
Collect at least 30 days of representative usage; preferably 60–90 days including a full billing cycle. Segment by feature, provider/model, plan cohort, new/returning account and high-percentile usage. Exclude internal/admin traffic from customer unit economics, but retain a separate operational view.

## Pricing decision gate
Do not approve prices or advertise unlimited usage until:
1. provider usage is attributable to feature actions;
2. failed attempts and fallback calls are included;
3. provider invoices reconcile with telemetry;
4. payment fees, tax, hosting, email and support costs are included;
5. p50, p90 and p95 monthly cost per paying account are understood;
6. quotas and fair-use controls are tested against high-usage accounts.

Preserve existing PayFast plan identifiers, recurring amounts and entitlements for current subscribers. Any recurring-price migration requires explicit customer consent and a tested rollback plan.
