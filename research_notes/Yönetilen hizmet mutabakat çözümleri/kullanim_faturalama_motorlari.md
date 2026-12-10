# Usage-based billing / metering / rating engines and IT chargeback (TBM/FinOps): concepts a custom MSP monthly reconciliation app should borrow

Research note (2026-12-10). Method caveat: in this research session the network blocked direct page fetches from docs.getlago.com, getlago.com, withorb.com, docs.withorb.com, metronome.com, docs.stripe.com and learn.microsoft.com. Findings for those vendors come from (a) search-engine summaries of the official pages (URL cited), or (b) the Lago open-source source code on GitHub, which could be read directly. Where a claim rests only on a search summary, it is marked "(search summary)". Treat those as needing a re-check before they are quoted as exact vendor behaviour.

## 1. Core concepts: meters, aggregation types, event vs. snapshot (gauge), period close, late data, idempotency

### Takeaway
Every modern engine separates (1) an immutable raw-event/usage store, (2) a "billable metric/meter" definition (filter + aggregation + group-by), and (3) a pricing/charge layer that rates the aggregated quantity. Aggregations fall into a small standard set (count, sum, max, unique count, latest/last, time-weighted sum). Gauge quantities (servers, vCPU, RAM, rack U) need either "latest/max" or a time-weighted aggregation. Corrections never overwrite history: they add amendment overlays, and an invoice that is already issued is fixed with a credit note or void-and-reissue.

### Cited Findings
**Lago (open source, AGPL), meter data model, read from source code:**
- Lago's `BillableMetric.aggregation_type` enum is `count_agg`, `sum_agg`, `max_agg`, `unique_count_agg`, `weighted_sum_agg`, `latest_agg`, and `custom_agg`. The source comments mark `custom_agg` as "deprecated ... only kept for legacy metrics". Value 4, `recurring_count_agg`, was deleted. — [lago-api billable_metric.rb](https://github.com/getlago/lago-api/blob/main/app/models/billable_metric.rb)
- Each metric has a boolean `recurring` flag. Lago rejects `recurring` for `count_agg`, `max_agg` and `latest_agg`. A recurring metric carries its value into the next period instead of resetting, so a gauge is modelled as recurring sum, recurring unique count, or weighted sum. — [lago-api billable_metric.rb](https://github.com/getlago/lago-api/blob/main/app/models/billable_metric.rb)
- `weighted_interval` has the single value `seconds` and is required for `weighted_sum_agg`. Metrics also carry `rounding_function` (round/ceil/floor) and `rounding_precision`. — [lago-api billable_metric.rb](https://github.com/getlago/lago-api/blob/main/app/models/billable_metric.rb)
- Lago describes WEIGHTED SUM as summing "the value of a defined event property" and prorating it "based on time used per period". Proration is per second, and the metric can be metered or recurring (search summary). — [Lago docs: Weighted sum](https://getlago.com/docs/guide/billable-metrics/aggregation-types/weighted-sum)
- Lago's docs define LATEST as the latest value of a property and MAX as the maximum value in the period (search summary). — [Lago docs: Aggregation overview](https://getlago.com/docs/guide/billable-metrics/aggregation-types/overview)
- An invoice row in the Lago schema has an `applied_grace_period` integer column. This is the grace window after period end during which a draft invoice can still absorb late usage before it is finalized. — [lago-api invoice.rb](https://github.com/getlago/lago-api/blob/main/app/models/invoice.rb)

**OpenMeter (open source, Apache 2.0):**
- OpenMeter ingests CloudEvents, attributes usage to customers, and aggregates it in real time. Event processing is asynchronous. The runtime is "API and worker processes plus Kafka, ClickHouse, and PostgreSQL". Redis is optional, for "distributed deduplication and query progress". Usage can be queried "by time window or dimension". OpenMeter also offers entitlements, credit balances, rating of flat and usage-based charges, and "the invoice lifecycle". The Helm chart is labelled "not production". — [openmeterio/openmeter GitHub README](https://github.com/openmeterio/openmeter)

**Stripe Billing meters:**
- A meter event has an optional `identifier`. Stripe generates one if it is omitted and recommends a globally unique value. A duplicate returns the `duplicate_meter_event` error. The Go SDK reference says uniqueness is enforced "within a rolling 24 hour period". `timestamp` defaults to now (search summary). — [Stripe API: create meter event](https://docs.stripe.com/api/billing/meter-event/create); [stripe-go billing_meterevent.go](https://github.com/stripe/stripe-go/blob/v78.7.0/billing_meterevent.go); [Stripe v2 meter event](https://docs.stripe.com/api/v2/billing/meter-events/create)

**Orb, immutability and amendments:**
- Usage events are stored immutably. Corrections are applied as amendments, using a read-path overlay on top of the original events. Originals are archived rather than deleted, and are not used for billing (search summary of Orb docs). — [Orb: Backfill and amend events](https://docs.withorb.com/events-and-metrics/reporting-errors); [Orb: query-based billing](https://docs.withorb.com/architecture/query-based-billing)
- Before invoice finalization, Orb recalculates billing when usage or pricing is corrected. Issued invoices are preserved and are corrected through credit notes, voiding, or void-and-reissue. When a backdated price change takes effect before the last billing date, Orb re-issues the previously billed invoice instead of carrying the delta forward (search summary). — [Orb: billing architecture](https://docs.withorb.com/billing-architecture); [Orb blog: Two clocks of billing](https://www.withorb.com/blog/two-clocks-of-billing)
- Orb markets "event-to-invoice lineage", meaning every invoice charge can be traced back to its source events (vendor claim). — [Orb: accuracy](https://www.withorb.com/products/accuracy)
- Orb's engineering post "Two clocks of billing" deals with event time vs. processing/billing time. Only the title and summary were reachable; the full text could not be fetched. — [Orb blog](https://www.withorb.com/blog/two-clocks-of-billing)

**Metronome:**
- Metronome positions its platform as "low-latency streaming architecture" for real-time entitlements, alerts and cost controls. Its Aug 2025 post argues for separating pricing logic from product code and capturing usage in real time (search summaries). — [Metronome: Launch, iterate, scale](https://metronome.com/blog/launch-iterate-and-scale); [Metronome: SaaS billing architecture](https://metronome.com/blog/saas-billing-architecture)

**Hyperscaler reconciliation at scale (Microsoft CSP):**
- Microsoft Partner Center publishes **unbilled** and **billed** daily rated usage reconciliation data. The Reconciliation API v2 uses an asynchronous "submit request -> check status -> download line items from Azure blob storage" pattern. Unbilled daily rated usage contains line items only when consumption occurs (search summary). — [MS Learn: Billed/Unbilled Daily Rated Usage Reconciliation API v2](https://learn.microsoft.com/en-us/partner-center/developer/get-billed-unbilled-usage-reconciliation); [MS Learn: Daily rated usage recon files](https://learn.microsoft.com/en-us/partner-center/daily-rated-usage-recon-files)

### Inferences
- **Map Lago's aggregations to the client's quantities.** Server count and DB-instance count are recurring unique counts of CI IDs. vCPU, RAM and rack U totals are a gauge sum per CI, handled either as `latest` per CI or as a time-weighted sum. Security EPS is `max`, a percentile, or an average over the samples. Man-days from ITSM/PPM is a plain `sum` of approved timesheet or worklog entries (a flow, not a gauge).
- **Store snapshots as data, not as overwrites.** The CMDB is a state store, not an event stream, so the app should convert it into one of two forms. (a) Daily snapshot events, keyed by `(ci_id, snapshot_date)`, with a deterministic event ID so that re-ingestion is idempotent. (b) CI lifecycle change events (created, attribute-changed, retired) with effective timestamps, which make a time-weighted calculation possible. Do not read live CMDB state at invoice time. If the CMDB is edited afterwards, the bill becomes non-reproducible.
- **Borrow three patterns from Orb, Stripe and Lago:**
  - an immutable usage ledger;
  - a deterministic idempotency key per usage record;
  - a grace period before draft becomes final. After finalization, corrections become credit notes or rebills, not edits.
- **Borrow the unbilled/billed split from Microsoft CSP.** An "unbilled (current period, provisional)" usage view next to a "billed (frozen at invoice)" view is a good UX for customer-facing reconciliation.

### Gaps
- Exact Stripe meter aggregation formulas (sum/count/last) and the backdating limit for meter-event timestamps could not be verified. Search results did not confirm them, and docs.stripe.com was blocked.
- The full text of Orb's "Two clocks of billing" and of Lago's grace-period documentation could not be read (domains blocked).
- No first-hand source was found for OpenMeter's exact aggregation list or dedup window.

## 2. Proration methods for gauge quantities (servers/vCPU/RAM changing mid-month)

### Takeaway
There are four common bases: high-water mark (peak), time-weighted or daily average, end-of-period snapshot, and start-of-period snapshot. High-water mark is the most common in MSP and device-based contracts and the most vendor-friendly. Time-weighted average is the fairest and is what cloud-style engines (Lago weighted sum) implement natively. Snapshots are simplest but can be gamed and miss short-lived assets.

### Cited Findings
- **High-water mark.** Workbrew's MSP billing uses "the highest number of Devices the customer Workspace had at any single point in the month". Auvik also uses peak logic for billable devices (search summary). — [Workbrew: MSP billing](https://workbrew.com/docs/msp-billing); [Auvik: billable devices](https://support.auvik.com/hc/en-us/articles/41493476040980-How-does-Auvik-identify-what-devices-and-assets-are-billable)
- **Sampled peak.** Ordway describes metering the level of consumption at regular intervals (e.g. hourly) and billing the peak sample. Datadog bills hosts by dropping the top 1% of hourly readings before taking the maximum (a 99th-percentile high-water mark). Datadog bills custom metrics on the monthly average (search summary). — [Ordway: High water mark billing](https://ordwaylabs.com/blog/high-water-mark-billing/); [Ordway: Calculating billable usage quantity](https://ordwaylabs.com/resources/guides/usage-based-pricing-guide/calculating-billable-usage-quantity/); [DataDog docs issue #15465](https://github.com/DataDog/documentation/issues/15465)
- **Average.** Auvik calculates some products on "average usage, high-water mark usage, and unique user usage". Averages soften short spikes (search summary). — [Auvik](https://support.auvik.com/hc/en-us/articles/41493476040980-How-does-Auvik-identify-what-devices-and-assets-are-billable)
- **Snapshot.** Licence true-up guidance describes counting at a specific date, typically the contract anniversary. This gives a fixed point to prepare for, but misses assets added just after or removed just before that date. The same source calls high-water mark "the most commercially disadvantageous" method for buyers (search summary; source is buyer-advocacy content). — [Autodesk true-up process](https://autodesksaudits.com/blog/autodesk-true-up-process-enterprise/)
- **Commitment plus peak.** A JumpCloud-style clause bills the gap between the committed quantity and the high-water mark whenever the peak exceeds the commitment (search summary). — [Law Insider: Committed period subscriptions](https://www.lawinsider.com/clause/committed-period-subscriptions)
- **Lago's proration rules (from source code):**
  - A prorated charge is not allowed for metered (non-recurring) metrics.
  - It is not allowed for `weighted_sum` metrics, because they "already apply pro-ration logic".
  - In arrears, proration allows only the standard, volume or graduated charge models (not package, graduated_percentage or percentage).
  - In advance, proration allows only standard.

  — [lago-api charge.rb](https://github.com/getlago/lago-api/blob/main/app/models/charge.rb)
- Lago's weighted sum prorates per second over the period (search summary). — [Lago: Weighted sum](https://getlago.com/docs/guide/billable-metrics/aggregation-types/weighted-sum)
- **Daily granularity in hyperscalers.** Microsoft CSP rates Azure consumption daily ("daily rated usage"), with one line per day per meter. Daily granularity is effectively the industry norm for consumption reconciliation (search summary). — [MS Learn: Daily rated usage recon files](https://learn.microsoft.com/en-us/partner-center/daily-rated-usage-recon-files)

### Inferences
- **Pros and cons for the MSP case** (synthesis):
  - *Daily snapshot average*, i.e. Σ daily quantity / days in month. Fair, smooths noise, robust to one bad CMDB day, and easy to explain ("server existed 12 of 30 days = 0.4 unit"). The cost is daily snapshot storage and fractional quantities, so a rounding rule is needed.
  - *Max-in-period / high-water mark.* Simple and favours the provider. It punishes migrations: old and new servers coexisting for a day double-counts. A single CMDB data-quality spike becomes a bill, so it needs spike guards such as a percentile, or a minimum duration of N days before a CI counts.
  - *End-of-period.* Simplest and easy to audit. It misses assets that were alive mid-month and creates incentives to decommission on the 30th. It also makes the bill sensitive to CMDB lag at month end.
  - *First-of-month / start-of-period.* Matches billing in advance for fixed recurring fees, with changes trued-up next month. A common pattern is "bill in advance on day-1 count, settle deltas in arrears", which is what the Lago pay-in-advance plus prorated recurring charge produces.
- **What the contracts actually say:** managed-services and device contracts in the sources mostly use high-water mark or a day-1/anniversary count plus true-up. Daily averaging is what cloud and hyperscaler pricing does.
- **Recommendation:** make the proration method a per-contract-line attribute (`quantity_basis`: DAILY_AVG | PEAK | PEAK_P99 | EOP | SOP), sourced from CRM contract terms, rather than hard-coding one. Store daily snapshots so any basis can be recomputed and so a customer dispute can be answered with a day-by-day table.
- Define a **minimum billable duration** and a **rounding rule** (e.g. ceil to 0.01 units, or whole days) explicitly. Lago's `rounding_function`/`rounding_precision` is precedent.

### Gaps
- No neutral industry survey was found quantifying which method managed-services contracts use most often. The "high-water mark is common" conclusion rests on a few vendor examples.
- No source was found on how Apptio or ServiceNow prorate CI counts mid-month in chargeback.

## 3. Pricing models: per-unit, tiered/volume/graduated, package, commitments, overage, true-up, bundles, discounts, price books, overrides, currency

### Takeaway
The standard charge-model set is: standard/per-unit, graduated (tiered), volume (all units at the reached tier), package (per block of N), percentage, and custom/dynamic. Price books, plans and contract overrides are layered on top. Commitments and prepaid drawdown, minimums, and overage surcharges form a separate "balance" layer, not a price model. The client's split (contract terms in CRM, list prices and discounts in SAP) maps onto plan / price book / customer override.

### Cited Findings
- Lago's `Charge.charge_model` enum is `standard`, `graduated`, `package`, `percentage`, `volume`, `graduated_percentage`, `custom`, `dynamic`. — [lago-api charge.rb](https://github.com/getlago/lago-api/blob/main/app/models/charge.rb)
- Each Lago charge carries `pay_in_advance` (rejected for volume charges), `prorated`, `invoiceable`, and `min_amount_cents`. `min_amount_cents` is a per-charge minimum spend, which cannot be positive on pay-in-advance charges. — [lago-api charge.rb](https://github.com/getlago/lago-api/blob/main/app/models/charge.rb)
- Lago invoice types include `subscription`, `add_on`, `credit`, `one_off`, `advance_charges`, `progressive_billing`, `contract`, and `credit_purchase`. Progressive billing issues a mid-period invoice when usage crosses a threshold. — [lago-api invoice.rb](https://github.com/getlago/lago-api/blob/main/app/models/invoice.rb)
- **m3ter prepayments and commitments:**
  - A prepayment can carry an overage surcharge percentage for usage beyond the prepaid amount.
  - The drawdown order between balances and prepayments is configurable at org or account level.
  - The merchant can include or exclude specific products and charge types from commitment drawdown.
  - Commitments can be billed in advance or in arrears.
  - The commitment amount "is payable regardless of the actual usage".

  (search summary) — [m3ter: Creating prepayments](https://docs.m3ter.com/guides/end-customer-accounts/creating-prepayments-for-accounts); [m3ter blog: Commitments](https://www.m3ter.com/blog/commitments-with-m3ter); [m3ter FAQ](https://docs.m3ter.com/faqs/faqs-configuration-rating-and-billing)
- Zuora documents a "Minimum Commitment" usage-billing feature, and Metronome publishes a guide to enterprise commit contracts. Orb announced "enterprise commitments". Only titles and URLs were available; content could not be read. — [Zuora: Minimum commitment](https://docs.zuora.com/zuora-billing/bill-your-customer/usage-billing/minimum-commitment); [Metronome: Practical guide to enterprise commit contracts](https://metronome.com/blog/a-practical-guide-to-enterprise-commit-contracts); [Orb: Announcing enterprise commitments](https://www.withorb.com/blog/announcing-enterprise-commitments)
- **Microsoft CSP price fields:**
  - `UnitPrice` is the list price.
  - `EffectiveUnitPrice` is the "adjusted unit price after discounts or credits", including promotions and Partner Earned Credit (PEC).
  - Reconciliation API v2 renamed the PEC field to `PartnerEarnedCreditPercentage` and changed it from a fraction to a percentage (0.15 becomes 15).
  - Savings plans add the `BenefitId`, `BenefitOrderId` and `BenefitType` columns.

  (search summary) — [MS Learn: Usage-aggregated recon files](https://learn.microsoft.com/en-us/partner-center/billing/usage-aggregated-reconciliation-files); [MS Learn: Recon API v2](https://learn.microsoft.com/en-us/partner-center/developer/get-billed-unbilled-usage-reconciliation); [MS Learn: Azure savings plan billing](https://learn.microsoft.com/en-us/partner-center/billing/azure-savings)
- **FinOps FOCUS 1.2 cost columns:**
  - `BilledCost` is the basis for invoicing, "inclusive of ... all reduced rates and discounts while excluding the amortization" of prepaid purchases. It is in the billing currency.
  - `EffectiveCost` is the amortized cost after negotiated and commitment discounts.
  - `ChargeCategory` is mandatory, with values Usage, Purchase, Tax, Credit and Adjustment.
  - v1.2 added `PricingCurrency` and the related pricing-currency columns. A test rule says the sum of BilledCost per billing period must match the invoices received.

  — [FOCUS 1.2 spec PDF](https://focus.finops.org/wp-content/uploads/2025/05/FOCUS-spec-v1_2.pdf); [FOCUS columns](https://focus.finops.org/docs/specification/v1-2/columns/); [FOCUS charge categorization](https://focus.finops.org/docs/specification/v1-2/features/charge-categorization/); [FOCUS test-spec](https://focus.finops.org/focus-specification/test-spec/)
- AWS made Data Exports for FOCUS 1.2 generally available. FOCUS 1.2 is not backward compatible with 1.0 (search summary). — [AWS CFM blog](https://aws.amazon.com/blogs/aws-cloud-financial-management/data-exports-for-focus-1-2-is-now-generally-available)

### Inferences
- **Per-line price model for the client:**
  - Most CMDB items (per server, per vCPU, per GB RAM, per rack U) are `standard` per-unit.
  - Volume discounts ("over 100 servers, all at X") are `volume`, and stepped bands are `graduated`.
  - EPS licensing is often `package` (per 1,000 EPS block) or tiered.
  - Man-days is `standard`, with role-based rates as separate charges or as a dimension.
- **Keep three price columns on every invoice line**, modelled on Microsoft CSP and FOCUS: `list_unit_price` (SAP price book), `effective_unit_price` (after customer discount or contract override), and `billed_amount`. Also record `discount_source` (SAP condition record ID or CRM contract clause). This makes "why is this price X?" answerable, which is the core of reconciliation.
- **Model commitments and minimums as a separate layer** (m3ter, Lago): `commitment_amount`, `drawdown scope`, `overage rate/surcharge`, and `true-up cadence` (monthly or annual). Do not bake them into unit prices.
- **Carry currency in two columns**, following FOCUS: pricing currency (contract) and billing currency (invoice). Snapshot the FX rate used, if TRY/EUR/USD mixing exists.

### Gaps
- Chargebee, Togai and Amberflo pricing-model specifics were not researched within the tool budget. Togai was acquired by Zuora in 2024 per general knowledge; this is not verified here.
- Zuora's own price-book and charge-model docs were not read.

## 4. Invoice lifecycle: draft/preview, approval, adjustments, credit notes, rebill, versioning, audit trail, immutability, ASC 606/IFRS 15

### Takeaway
All mature engines use a state machine of the form draft/preview → finalized/posted (immutable) → [voided | credited] → optional regenerated invoice linked to the voided one. Edits are allowed only in draft. Every post-finalization correction is a new document (credit note, debit memo, or void-and-reissue), and revenue recognition is driven by posting events, not by edits.

### Cited Findings
- **Lago invoice state machine (from source):**
  - Visible statuses: `draft`, `finalized`, `voided`, `failed`, `pending`.
  - Internal statuses: `generating`, `open`, `closed`, `deleted`.
  - Events: `finalize` (draft→finalized), `mark_as_deleted` (draft→deleted), `void` (finalized→voided). Voiding sets `voided_at` and stops payment processing.
  - `voidable?` is false if any amount has been paid, a dispute was lost, or non-voided credit notes exist.
  - A regenerated invoice links back through `voided_invoice_id` (has_one `regenerated_invoice`).
  - Invoices carry a `version_number` (default 4), so the calculation logic is versioned per invoice. Credit notes are not available on invoices with version < 2.

  — [lago-api invoice.rb](https://github.com/getlago/lago-api/blob/main/app/models/invoice.rb)
- **Zuora:**
  - Bill-run settings include auto-posting billing documents (invoices, credit memos, debit memos) when the bill run completes.
  - Memo information can be edited only in Draft status.
  - A credit memo generated by a bill run shows the invoice it credits.
  - Revenue-recognition rules can be defined for credit and debit memos, and revenue events include "Invoice Posted" and "Invoice Cancelled".
  - The credit-memo API accepts an externally generated PDF (Draft or Posted, max 4 MB, 50 files per memo).

  (search summary) — [Zuora: Billing rules – Bill run](https://docs.zuora.com/en/zuora-billing/set-up-zuora-billing/configure-billing-settings/general-billing-settings/define-billing-rules/billing-rules---bill-run); [Zuora: Memo item detail](https://docs.zuora.com/en/zuora-billing/bill-your-customer/adjust-invoice-amounts/invoice-settlement/credit-memos-and-debit-memos/management-of-debit-and-credit-memos/view-information-of-credit-and-debit-memos/memo-item-detailed-information); [Zuora API: upload file for credit memo](https://developer.zuora.com/v1-api-reference/api/credit-memos/post_uploadfileforcreditmemo); [Zuora: Revenue event item credit memo item data source](https://docs.zuora.com/en/zuora-platform/data/zuora-reporting/data-sources-and-exports/data-source-reference/revenue-event-item-credit-memo-item-data-source)
- Zuora Revenue integrates with Zuora Billing to produce ASC 606/IFRS 15 revenue schedules. A third-party source says it is a separate licence (search summary; licensing not verified with Zuora). — [Zuora: Integration with invoice settlement](https://docs.zuora.com/en/accounts-receivable/finance/get-started-with-zuora-finance/integration-with-invoice-settlement); [Houseblend: NetSuite/Zuora/Chargebee](https://www.houseblend.io/articles/netsuite-zuora-chargebee-billing-integration)
- Under ASC 606/IFRS 15, usage-based revenue is generally recognized as the usage occurs, not when invoiced. Prepaid amounts are deferred and recognized as they are drawn down. Booking prepaid bundle revenue at invoice date is flagged as a violation. These are Zuora and third-party guidance, so verify with the client's auditors (search summary). — [Zuora guide: AI billing for usage-based products](https://www.zuora.com/guides/ai-billing-for-usage-based-products/); [La Confianza blog on Zuora consumption billing](https://www.laconfianzatech.com/blog/consumption-billing-in-the-ai-era-zuoras-playbook-for-usage-based-and-token-driven-revenue)
- Metronome publishes revenue-recognition examples for commit and usage contracts (title only). — [Metronome docs: Revenue recognition examples](https://docs.metronome.com/reports-insights/revenue-recognition/revenue-recognition-examples)
- Orb: issued invoices are preserved, and corrections go through credit notes, void, or void-and-reissue. Backdated changes re-issue the prior invoice (search summary). — [Orb: billing architecture](https://docs.withorb.com/billing-architecture)

### Inferences
- **Recommended state machine for the client's app:**
  - Statuses: `DRAFT (auto-computed)` → `IN_REVIEW` (exception queue) → `APPROVED` → `POSTED_TO_SAP` (immutable; SAP doc number stored) → `CREDITED | VOIDED_REISSUED`.
  - Store a `calculation_version` and an immutable "rating snapshot" on each invoice: input quantities with their source record IDs, price and discount record IDs, and the rules version. This mirrors Lago's `version_number` and Orb's event-to-invoice lineage.
- **Exceptions belong in the draft/review stage**, as a queue of typed exceptions:
  - CI without a customer;
  - CI without a contract line;
  - price missing in SAP;
  - quantity delta month-over-month above a threshold;
  - man-days without an approved PO.

  The month-close cutoff equals the grace period. Late CMDB or ITSM corrections after posting go into the next cycle as an adjustment line, or as a credit/debit note referencing the original invoice. Never edit the posted invoice.
- **Push to SAP as documents, not edits.** In SAP SD/FI terms, an invoice is a billing document; a correction is a credit or debit memo request referencing it; and a cancellation is a reversal document. This lines up naturally with the Lago/Zuora model.
- **Revenue recognition hook:** for monthly-in-arrears managed services, recognition is roughly equal to billing. Annual prepaid commitments need deferral schedules, typically handled in SAP (RAR) rather than in the reconciliation app. The app only needs to emit performance-obligation and service-period fields (`service_period_start/end` per line).

### Gaps
- Chargebee's invoice lifecycle (pending invoices, "consolidated invoicing") and Stripe's draft → open → paid/void/uncollectible states were not verified in this session (docs blocked). Both are commonly documented but uncited here.
- No primary ASC 606 text was consulted. The revenue statements are vendor and third-party guidance.

## 5. TBM / chargeback / showback cost allocation, plus build-vs-buy lessons and known pain points

### Takeaway
TBM tools allocate *cost*, not price. Costs move in layers (cost pools → resource towers → solutions/services → consumers), using allocation rules driven by CMDB relationships and consumption metrics. They are showback-oriented. An MSP's customer invoice is a *pricing* problem (contract price × quantity), so the client should borrow TBM's driver-based allocation and data-quality practices mainly for internal margin analysis, not for invoicing. Build-vs-buy literature from the billing vendors stresses that the hard parts are edge cases, not happy-path math: time, proration, plan changes, late data, corrections, auditability.

### Cited Findings
- **TBM Taxonomy layers:**
  - The Cost Pool layer categorizes spend by what was purchased (labor, software, cloud services, etc.) and separates opex from capex. The 2013 v1.0 pools were hardware, software, internal labor, external labor, facilities/overhead, telecom, and outside services.
  - Resource Towers group resources by technical function (compute, storage, …). Mapping to towers is a separate exercise from cost-pool mapping.
  - The taxonomy has versions 1.0–5.0, so names differ by version.

  (search summary) — [TBM Council: Taxonomy](https://www.tbmcouncil.org/taxonomy); [TBM Taxonomy v1.0 (2013) PDF](https://www.tbmcouncil.org/wp-content/uploads/TBM-Taxonomy-v1.0November2013.pdf); [TBM Practice Lead's Guide](https://www.tbmcouncil.org/the-tbm-practice-leads-guide-to-the-tbm-taxonomy/); [WA state TBM Taxonomy v4.0 placemat](https://cybersecurity.wa.gov/sites/default/files/2023-07/TBM%20Taxonomy%20v4.0%20Placemat.pdf)
- Apptio's ATUM (Apptio TBM Unified Model) is its best-practice implementation of the taxonomy. Allocation strategies include even spread, manually assigned percentages, and consumption-based drivers. Labor can be split by time tracking, usage, or proportional methods. Apptio calls showback "Bills of IT" that are "below the line", because no money changes hands (search summary). — [Apptio: ATUM](https://www.apptio.com/ja/platform/atum/); [Apptio: What is TBM](https://www.apptio.com/blog/what-is-tbm-technology-business-management-explained/); [IBM Think: TBM](https://www.ibm.com/think/topics/technology-business-management)
- **ServiceNow Financial Management / Cost Transparency:**
  - Expense allocation rules assign costs to business units or cost centers based on criteria such as the associated configuration item or service consumption. Example: 100% of a server's expense goes to the department that owns it.
  - Script-based rules handle complex cases (business service → cost center by usage).
  - Distribution rules spread bulk costs, e.g. monthly datacenter power spread evenly over all servers.
  - A cost model is "a set of rules, methods, and metrics that determines the allocation of expenses". ServiceNow docs state that the allocation process "is not for charge-backs" but reflects the consumer's expenses.

  (search summary) — [ServiceNow docs: Allocating expenses](https://www.servicenow.com/docs/r/4Pll~Vzr5Rr79UNYLnUdJw/APzFKNDLJJQ8ZaZrTEXy1Q); [ServiceNow: Prescriptive cost models](https://www.servicenow.com/docs/r/s8BPDWDEVTaN0SLuos4GTg/ssPClams7mDDqw_zXlaswA); [ServiceNow: Create a cost model](https://www.servicenow.com/docs/r/s8BPDWDEVTaN0SLuos4GTg/pOclvLDX5YguEA3~Ed0mQA)
- Brightfin describes three chargeback approaches on ServiceNow: pass-through, cost modelling followed by chargeback, and a service-provider (rate-card) model. It distinguishes showback (visibility only) from chargeback (actual billing) (third-party). — [Brightfin: IT chargeback models on ServiceNow](https://www.brightfin.com/it-chargeback-models-on-servicenow/)
- **Build vs. buy (vendor essays; note the bias, since all are sellers of billing software):**
  - Metronome's Jan 2023 post "Why usage-based billing is so hard" opens a series on billing infrastructure.
  - "Why the fastest growing companies are ditching in-house billing" calls in-house systems fragile and spread across teams.
  - Orb's "Common usage-based billing errors" catalogues typical errors.

  Full texts could not be fetched (search summary). — [Metronome blog](https://metronome.com/blog/why-usage-based-billing-is-so-hard); [Metronome: Ditching in-house billing](https://metronome.com/blog/why-the-fastest-growing-companies-are-ditching-in-house-billing); [Orb: Common usage-based billing errors](https://www.withorb.com/blog/three-common-usage-based-billing-errors-and-how-to-solve-them)
- Lago's essay "Why billing systems are a nightmare for engineers" exists, but the fetch was blocked and its content is not verified here. — [Lago blog](https://www.getlago.com/blog/why-billing-systems-are-a-nightmare-for-engineers)
- Microsoft CSP reconciliation is a known pain point at scale. Field semantics changed between API versions (the PEC fraction became a percentage). Third-party reconciliation vendors exist specifically to map CSP recon fields into PSA tools and recommend validating on `EffectiveUnitPrice` rather than `UnitPrice` (third-party). — [MS Learn: Recon API v2](https://learn.microsoft.com/en-us/partner-center/developer/get-billed-unbilled-usage-reconciliation); [Sync365: 12 CSP reconciliation field groups](https://www.sync365license.com/microsoft-csp-reconciliation-fields/); [Octopus: Microsoft CSP billing explained](https://www.octopus.cloud/blog/microsoft-csp-billing-explained-a-guide-for-providers-and-hosters)
- The OpenMeter repo states its Helm chart and Docker Compose setups are not production topologies. Self-hosting an OSS metering stack (Kafka + ClickHouse + Postgres) carries real operational cost. — [OpenMeter GitHub](https://github.com/openmeterio/openmeter)

### Inferences
- **Build vs. buy for this client.** Usage-billing SaaS (Orb, Metronome, m3ter) is optimised for high-volume event streams and self-serve SaaS. This client has low volume (hundreds to thousands of CIs, monthly), and its complexity sits in master-data joins (CMDB CI ↔ CRM contract line ↔ SAP material and price condition ↔ customer), exception handling, and SAP posting.
  - A custom app is defensible, but it should *copy* the data model: meter, charge, plan/contract override, commitment, invoice state machine, immutable usage ledger.
  - A middle path is embedding Lago (AGPL; licence implications should be checked) or OpenMeter (Apache 2.0) as the rating core.
- **Borrow from TBM:**
  - driver-based allocation (e.g. spread shared DC/rack/power cost by U or by server count) for internal margin and showback per customer;
  - the explicit separation of "cost" from "price";
  - data-quality KPIs, such as the share of CIs mapped to a customer or contract. Unmapped CIs are the #1 cause of revenue leakage in CMDB-driven billing.
- **Borrow the "unbilled preview" from Microsoft CSP.** Expose a customer- or account-manager-visible running month-to-date preview, so disputes surface before month close rather than after posting.
- **Pain-point checklist the app must handle explicitly:**
  - mid-month contract start/end and price changes (effective-dated price records);
  - CI reassignment between customers mid-month (split by effective date);
  - late CMDB or ITSM corrections after close;
  - duplicate ingestion (idempotency keys);
  - rounding and currency;
  - commitment true-ups;
  - re-rating a past period after a price or contract amendment (compute the delta, issue a credit or debit note);
  - full lineage from invoice line to source records.

### Gaps
- Flexera One, Cloudability and CloudHealth shared-cost allocation specifics (e.g. Cloudability "business mappings", CloudHealth "perspectives") were not researched within the tool budget.
- No independent (non-vendor) quantitative data was found on build-vs-buy failure rates or on revenue leakage percentages.
- Chargebee, Amberflo and Togai were not covered.
