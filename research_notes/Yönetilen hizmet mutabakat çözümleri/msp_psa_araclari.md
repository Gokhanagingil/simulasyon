# MSP / PSA Tooling for Per-Unit (CI-based) Recurring Billing Reconciliation

Method note: The session's network blocked direct page fetches for the main vendor domains (usehalo.com, connectwise.com, meetgradient.com, deskday.com), and reddit.com is not reachable by the search tool. Findings below come from web-search result extracts of the cited pages, gathered 2026-12-10, not from full-page reads. Real r/msp practitioner threads could NOT be retrieved, so "practitioner" evidence is limited to review sites, consultant blogs and vendor case anecdotes. Most sources are vendor marketing. Treat vendor numbers as claims.

## Q1. How do these tools link asset/device counts (RMM/CMDB) to contract line quantities? Automated or manual approval?

### Takeaway
The common MSP pattern is that the PSA contract or agreement line is the billing object, and its quantity is overwritten on a schedule (nightly, daily, or at invoice generation) by a count pulled from the RMM, a vendor API, or the PSA's own asset table. Native PSA and RMM syncs usually write counts **automatically, with no approval step**. The newer reconciliation overlays (Gradient, Thread, BillingReconcile, Morton Command, RevSync, CloudOlive) instead add a **compare, flag, approve, then write back** step.

### Cited Findings

**ConnectWise PSA (Manage): agreement "additions" whose quantities are fed by RMM or other tools**
- N-able N-central: a "billing profile" pushes device counts to ConnectWise Manage **Agreement Additions** on a chosen day of the month. Example from the docs: "If today is August 14 and you pick '15'… the Agreement Additions… will be updated with device counts starting tomorrow." — [N-able docs](https://documentation.n-able.com/N-central/userguide/Content/Administration/PSA_Integration/ConnectWise/PSA_ConnectWise_Setup_BillingProfiles.htm)
- Datto RMM → ConnectWise: the addition's total quantity tracks the device count automatically. Limits: "Agreement Mapping… supports only one agreement type per device type." Also, if mapping is configured after a device has already synced as a ConnectWise configuration, "the Total Quantity field will not be updated to reflect the current total". This is a stale-count trap. — [Datto RMM help](https://rmm.datto.com/help/en/Content/2SETUP/Integrations/3rdPartyIntegrations/ConnectWise.htm)
- CyberFOX AutoElevate: each night it overwrites the quantity on one matching addition with the count of recently active agents. It changes quantity only, never rates, products, dates or status. It **fails if an agreement has two or more lines for the same catalog product**. — [CyberFOX support](https://support.cyberfox.com/psa-ticketing-integrations/connectwise-manage-psa-agreement-billing-sync)
- Bitdefender GravityZone creates a monthly usage record per company in ConnectWise PSA and auto-updates it when new endpoints are installed. — [Bitdefender](https://www.bitdefender.com/business/support/en/77211-453617-connectwise-psa.html)
- Consultants describe the ConnectWise "Global Additions tab" as a way to cut agreement-update pain, which means bulk manual editing is still a common workflow. — [Visionary360](https://www.visionary360.com/removing-agreement-update-pain-with-the-global-additions-tab-connectwise-manage/)
- ConnectWise sells a "Cloud Billing" PSA module. It reconciles cloud-vendor spreadsheets automatically, tracks license counts, and raises audits when counts rise or new SKUs appear. The page is undated, and no launch date was found. — [ConnectWise Cloud Billing](https://www.connectwise.com/platform/psa/cloud-billing)
- A 2026 comparison says ConnectWise has the edge over Autotask on cloud and usage reconciliation (vendor bills, license counts). Autotask's contract billing is rated "industry-leading", but Autotask has no native customer inventory: endpoints and configurations are tracked in IT Glue. — [LTVplus](https://www.ltvplus.com/msp/connectwise-manage-vs-autotask-psa/); [Rallied](https://rallied.ai/blog/connectwise-psa-vs-autotask/)

**Datto/Kaseya Autotask PSA (contracts, services, service bundles), Kaseya Quote Manager**
- Datto RMM syncs **billing metrics daily** to a data lake that Autotask and Kaseya BMS can read via KaseyaOne. The metrics include total devices (excluding smartphones, tablets and unapproved devices), desktops plus laptops, and network device types. Devices are excluded from billing by putting them in a global group named "NotBillable". — [Datto RMM help, Integrated Customer Billing](https://rmm.datto.com/help/en/Content/2SETUP/Integrations/IntegratedCustomerBilling.htm)
- Autotask "Rule-Based Billing" on a contract counts devices or users on a chosen date. Per-device billing needs an Autotask–RMM connection. The guide recommends filtering on Datto RMM devices, but says not to filter if you run several RMMs. — [AG MSP Coaching](https://agmspcoaching.com/post/best-autotask-contract-configurations-part-3-6944)
- ContractBridge, a third-party connector, counts devices per customer through the Datto RMM API. "A device counts towards the first matching product and never twice", which is explicit de-duplication. It updates daily, weekly or monthly and changes only the lines that moved. — [ContractBridge](https://contractbridge.eu/koppelingen/datto-rmm-autotask?lang=en)
- Kaseya Quote Manager (KQM) → Autotask: only **recurring** KQM services sync, as Autotask Service quote items. KQM bundles "are not supported in Autotask". Service-bundle sync is **one-way**, from Autotask to KQM. Changing a service from recurring to non-recurring orphans the mapped Autotask service. Contracts can only be created if items are synced to opportunities, not tickets. — [KaseyaOne help](https://help.one.kaseya.com/help/Content/Integrations/psa/autotask/autotask-kaseya-quote-manager.htm); [KQM help](https://help.quotemanager.kaseya.com/help/Content/2-integrate/autotask/autotask-integration-setup.htm)
- No documentation was found for a product named "Kaseya Quote & Invoice". The current Kaseya quoting product is Kaseya Quote Manager.

**HaloPSA**
- Recurring-invoice lines can take their quantity from an **asset count** (all asset types or chosen types), from users, or from subscriptions/integrations. A minimum or free quantity can be set. The quantity "updates automatically as the count… goes up or down". — [Halo guide 1970](https://www.usehalo.com/guides/1970); [Halo guide 1958](https://www.usehalo.com/guides/1958)
- A setting under Configuration > Billing > Recurring Invoices stops automatic adjustments from dropping the quantity below the minimum. — [Halo guide 2319](https://www.usehalo.com/fr/guides/2319)
- The quantity is recalculated **when each invoice is generated**, not continuously, so it is a point-in-time count with no daily averaging. — [Renada tutorial (third-party, ~2 yrs old)](https://renada.co.uk/tutorials/recurring-invoices-in-halopsa)
- Inactive sites, users and devices are excluded from user- or device-based quantities. — [Halo guide 1958](https://www.usehalo.com/guides/1958)
- HaloPSA has no native RMM. Its integration ecosystem is narrower than ConnectWise (300+) or Autotask (170+). — [Worksent](https://worksent.com/blog/rmm-psa-integrations-guide/)

**Syncro, NinjaOne, SherpaDesk**
- Syncro "Universal Billing" (June 2025) pulls **daily license counts** from supported Syncro Marketplace vendors, maps them to customers and adds them to recurring invoices automatically. — [BusinessWire](https://www.businesswire.com/news/home/20250624072008/en/Syncro-Announces-Universal-Billing-to-Eliminate-Missed-Invoices-and-Recover-Lost-Revenue); [Syncro](https://syncrosecure.com/for-msps/psa/universal-billing/)
- NinjaOne prices its RMM per device. NinjaOne PSA has been generally available since Q1 2026, built natively into the RMM, with billing, ticketing, documentation and ITAM. No public PSA price. — [Breezer comparison (competitor-authored)](https://breezermm.com/blog/syncro-vs-ninjaone/)
- SherpaDesk: no relevant source found.

**Reconciliation overlays (compare, approve, write back)**
- Gradient MSP **Synthesize** (product page now titled "Reconcile") ingests vendor consumption data and compares it with PSA agreements. It works with Autotask, ConnectWise PSA, HaloPSA "and more". It "can generally work with your PSA agreements as they are today", and **"nothing changes in your PSA until you approve it"**. A managed service is offered in which Gradient staff run the reconciliation. — [Gradient Reconcile](https://www.meetgradient.com/billing-reconciliation); [Gradient home](https://www.meetgradient.com/)
- Gradient's history: "Billable" launched in Nov 2021. A Liongard integration was announced in 2022 to compare real usage against billed PSA quantities. — [BusinessWire 2022](https://www.businesswire.com/news/home/20220511005198/en); [G2 Synthesize](https://www.g2.com/products/synthesize-billing/discuss)
- Mailprotector lists Gradient as interfacing with ConnectWise, Autotask, Kaseya BMS, Syncro, HaloPSA and Pulseway. — [Mailprotector](https://mailprotector.com/integrations/)
- A competitor (Sync 365) characterises Gradient Reconcile as "review-and-write-back" rather than full billing automation. — [Sync365](https://www.sync365license.com/sync-365-vs-gradientmsp/)
- **Rewst** (iPaaS/RPA for MSPs): the "ConnectWise PSA Agreement Mapping Crate" maps user groups to agreement line items and fills the quantity. A daily cron re-syncs it. It needs the Microsoft Cloud Integration Bundle. — [Rewst docs](https://docs.rewst.help/documentation/crates/existing-crate-documentation/connectwise-psa-agreement-mapping)
- Rewst's prebuilt billing-reconciliation automation is "currently specific to ConnectWise PSA users" but can be customised for other PSAs. — [Rewst blog](https://rewst.io/resources/blog/how-to-automate-psa-software-for-msps/)
- Rewst also has Pax8 license-count comparison, Cove usage → PSA contracts, SentinelOne user counts → ConnectWise line items, and Pax8 → HaloPSA agreement updates. — [Rewst Pax8](https://beta.rewst.io/integrations/pax8/); [Rewst Pax8 subworkflow](https://docs.rewst.help/documentation/automations/subworkflows/prod-task-pax8-get-license-counts); [N-able/Cove](https://www.n-able.com/blog/rewst-integration-with-cove-helps-automate-key-workflows-for-increased-it-efficiency); [Rewst CW blog](https://rewst.io/resources/blog/6-cumbersome-msp-processes-rewst-can-automate-with-connectwise-manage/); [Rewst HaloPSA](https://rewst.io/integrations/halopsa/)
- Thread has a "License Billing Reconciliation" skill in its library. — [Thread docs](https://docs.getthread.com/skill-library/finance-and-billing/license-billing-reconciliation)
- Newer niche tools in 2025–2026 include BillingReconcile, Morton Command Center, RevSync, mspbilling.cloud and Sync 365.
  - BillingReconcile compares PSA invoice quantities with license and device counts before invoices go out, and uses "service mapping presets". — [BillingReconcile](https://billingreconcile.com/); [service mapping](https://billingreconcile.com/blog/service-mapping-presets-msp-billing-discrepancies)
  - Morton Command Center pulls RMM device counts and M365 seats and compares them with the contract rate. — [Morton Command](https://mortoncommand.com/msp-billing-reconciliation)
  - Other sites: [RevSync](https://www.revsyncmsp.com/); [mspbilling.cloud](https://mspbilling.cloud/billing-reconciliation); [Sync365 CW](https://www.sync365license.com/connectwise-manage-billing-reconciliation/)
- Open-source: "MSP Audit Helpers" checks service counts (RMM, Cove, Huntress, SentinelOne) against client agreements, using vendor APIs and manual setup. — [GitHub](https://github.com/gramcracker40/MSP-Audit-Helpers)
- An Autotask MCP pull request adds vendor-invoice import, catalog mapping, contract reconciliation and "change plans". It classifies lines as recurring / usage / one_time / proration / credit / minimum_commitment / vendor_fee / nfr_internal. It also has a **drift check that flags when the PSA sync reverts a write**. — [GitHub PR #187](https://github.com/GDSTechnology/autotask-mcp/pull/187)

**Distributor marketplaces (Pax8, Ingram, TD SYNNEX) and cloud rebilling**
- Pax8's native PSA integrations are free. They sync subscriptions to agreements or contracts and "automatically calculate prorations". — [Pax8 PSA guide PDF](https://www.pax8nebula.com/m/174334c2a130917a/original/Guide_en-GB_PSA-Integrations.pdf); [Pax8 blog](https://www.pax8.com/blog/psa-integrations/)
- On the Autotask side, Pax8 imports subscriptions into contracts and prorates quantity changes. — [Scopable](https://scopable.io/blog/pax8-vs-ingram-micro-msps-csp-billing)
- "Sync is not reconciliation": the Pax8 API sync is a **one-way** push of unit counts into the PSA and does not verify billing. — [CloudOlive](https://www.cloudolive.com/resources/view/connect-pax8-to-autotask-or-connectwise-reconcile-revenue-bill-with)
- Pax8 and PSA company records **share no common identifier**, so customer mapping is a prerequisite. — [Bumblebee](https://www.hirebumblebee.com/blogs/pax8-integration-guide-partnership)
- CloudCheckr (CMx/CMP) offers automated invoicing, re-rating, chargeback and showback for AWS and Azure rebilling. No public MSP price. — [CloudCheckr](https://cloudcheckr.com/products/cmx/); [AWS Marketplace](https://aws.amazon.com/marketplace/pp/prodview-s3pimhbls2qpm); [usage.ai](https://www.usage.ai/blogs/finops/best-cloud-cost-management-tools-for-msps/)
- Ingram Micro Xvantage and TD SYNNEX StreamOne: no specific reconciliation documentation was found.

**Reporting layers (MSPbots, BrightGauge)**
- BrightGauge pulls PSA, RMM, backup and accounting data into dashboards. 2026 pricing: Standard $325/mo, $291/mo billed annually. — [Rallied BrightGauge review](https://rallied.ai/blog/brightgauge-review/)
- MSPbots is priced on enabled users. — [MSPbots pricing](https://mspbots.ai/pricing)
- No documented built-in "agreement vs RMM count" audit was found for either product. They are used for custom dashboards.

### Inferences
- Three integration styles exist:
  1. **Push-count:** the RMM or vendor overwrites the PSA line quantity automatically, with no approval.
  2. **PSA-pull:** HaloPSA asset-count lines and Autotask rule-based billing count at invoice time.
  3. **Overlay reconciliation:** compare, show exceptions, a human approves, then write back (Gradient, Thread, BillingReconcile).
- The more mature tools move toward style 3 because blind overwrites cause disputes and drift.
- None of these tools natively prices **CI attributes**: vCPU, GB RAM, rack U, EPS, DB instances. They count devices, users and licenses. A per-vCPU or per-EPS model would need custom quantity sources (Halo custom fields or reports, Rewst workflows, or a custom integration that computes a quantity from CMDB attributes).
- The per-line mapping rules seen in the tools are direct design patterns for the client's CMDB-to-contract reconciliation engine:
  - one agreement type per device type
  - "first matching product, never twice"
  - "NotBillable" exclusion groups
  - a minimum or free quantity

### Gaps
- Exact behaviour of ConnectWise "Sell" (CPQ) when driving agreement quantities was not found.
- Kaseya "Quote & Invoice" as a product name was not found.
- No SherpaDesk billing details were found.
- No Ingram Xvantage or TD SYNNEX StreamOne reconciliation details were found.
- ConnectWise RMM/Asio native count-to-agreement documentation was not found.
- Full-text Halo and ConnectWise docs could not be fetched (network block).

## Q2. What problems do MSPs report (revenue leakage, under-billing, stale counts, disputes, proration, true-ups, double counting)? How large is leakage?

### Takeaway
Under-billing is the dominant failure mode: devices or seats get added but never reach the agreement. The widely quoted 5–15% revenue-leakage figure is a circular vendor number with no named primary study. Defensible figures are scarce: one dated Kaseya 2018 survey on time spent, and vendor-reported recovery of 2–8% of MRR.

### Cited Findings
- "Most MSPs lose money to under-billing, not over-billing. A device gets onboarded but never added to the contract." — [Morton Command](https://mortoncommand.com/msp-billing-reconciliation)
- Example: "RMM knows you're managing 712 endpoints; the invoice still bills 680." — [Morton Command blog](https://mortoncommand.com/blog/catching-msp-billing-leakage)
- The 5–15% of annual revenue lost to billing errors is attributed to DeskDay, a vendor, and repeated by others citing each other. **No named primary study.** — [DeskDay](https://deskday.com/revenue-leakage-in-mid-market-msps/); [Flamingo](https://www.flamingo.run/blog/msp-billing-software); [Anchor](https://www.sayanchor.com/post/msp-billing-software-managed-services-agreements)
- DeskDay's hypothetical: if 5% of license additions go unbilled, an MSP reselling $500k/yr loses $25k in margin. Hybr presents this as a "study" without naming it. — [DeskDay](https://deskday.com/revenue-leakage-in-mid-market-msps/); [Hybr](https://hybr.com/why-microsoft-csps-are-losing-revenue-in-2026-the-hidden-billing-gaps-nobody-talks-about/)
- An 8–12% unbilled device rate is "realistic" with no formal contract review. This is an experience-based estimate, not data. — [ITPortal](https://www.itportal.com/blogs/msp-asset-management/)
- A 5–10% tracking gap on 500 endpoints means "tens of thousands" a year in under-billing (vendor estimate). — [GiantRocketship](https://giantrocketship.com/blog/why-untracked-devices-are-your-msps-silent-margin-killer)
- Illustrative calculation: 10% unbilled at 500 devices × $40 ≈ $2,000/month. — [everythingcloud](https://everythingcloud.com/insights/msp-billing-reconciliation/)
- MSPs typically recover 2–8% of MRR once reconciliation runs consistently (vendor claim). — [everythingcloud](https://everythingcloud.com/insights/msp-billing-reconciliation/)
- Gradient claims up to 90% less reconciliation effort (unverified marketing). G2 lists too few reviews for buying insight. — [G2 Gradient](https://www.g2.com/sellers/gradient-msp)
- Gradient also writes about "revenue you never invoice and credits you never claim", meaning vendor-side credits as a second leakage source. — [Gradient resource](https://www.meetgradient.com/resources/the-msp-revenue-you-never-invoice-and-the-credits-you-never-claim)
- 2018 Kaseya figure cited by CloudCheckr: **35% of MSPs spend an hour or more per client per month on billing and reconciliation**. Dated and vendor-sourced. — [CloudCheckr](https://cloudcheckr.com/managed-service-provider/how-to-optimize-cloud-billing-management/)
- The unsourced claim that 42% of M365 E3 licenses in SMBs are unassigned or inactive is treated as unverified. — [Hybr](https://hybr.com/why-microsoft-csps-are-losing-revenue-in-2026-the-hidden-billing-gaps-nobody-talks-about/)
- Syncro anecdote: during Universal Billing setup, the customer Two River Computer found Proofpoint licenses it had never billed. — [Syncro / Yahoo Finance](https://finance.yahoo.com/news/syncro-announces-universal-billing-eliminate-130300584.html)

**Specific mechanics problems**
- **Timing:** seats added mid-month wait for the next billing cycle and create mismatches. — [everythingcloud](https://everythingcloud.com/insights/msp-billing-reconciliation/)
- **PSA lag:** PSA quantities lag behind the RMM, security, backup or management system. — [BillingReconcile device count](https://billingreconcile.com/msp-device-count-reconciliation)
- **Stale counts after a late mapping change** (Datto RMM → ConnectWise). — [Datto RMM help](https://rmm.datto.com/help/en/Content/2SETUP/Integrations/3rdPartyIntegrations/ConnectWise.htm)
- **Duplicate catalog lines break automated sync** (AutoElevate). — [CyberFOX](https://support.cyberfox.com/psa-ticketing-integrations/connectwise-manage-psa-agreement-billing-sync)
- **Double counting across multiple RMMs** is a design concern. Autotask guidance warns about filters when you run several RMMs. ContractBridge enforces "never twice". — [AG MSP Coaching](https://agmspcoaching.com/post/best-autotask-contract-configurations-part-3-6944); [ContractBridge](https://contractbridge.eu/koppelingen/datto-rmm-autotask?lang=en)
- **Proration and true-ups:** Pax8 auto-prorates, but its sync is one-way and does not verify. Reconciliation tools must classify proration, credit and minimum-commitment lines separately. — [CloudOlive](https://www.cloudolive.com/resources/view/connect-pax8-to-autotask-or-connectwise-reconcile-revenue-bill-with); [GitHub PR #187](https://github.com/GDSTechnology/autotask-mcp/pull/187)
- **Minimum commitments:** Kaseya CMQ charges the greater of the committed floor or actual usage, an example of a commit-plus-overage model. — [Flamingo CMQ](https://www.flamingo.run/blog/kaseya-cmq-billing)
- **Sync drift:** the PSA sync can revert reconciled writes, which needs a drift check. — [GitHub PR #187](https://github.com/GDSTechnology/autotask-mcp/pull/187)
- **Downstream system lag:** changes to a ConnectWise agreement during the month do not update the e-automate contract until the agreement invoice is generated. — [CEO Juice](https://support.ceojuice.com/hc/en-us/articles/360050237292-ID964-CW-Manage-PSA-Sync-with-e-automate-Contracts)

### Inferences
- For the client, the main risk is the same as for MSPs. A server added through an ITSM request becomes a CMDB CI, but the CRM/SAP contract quantity is not raised, so revenue is under-billed.
- A monthly per-line "billed vs actual vs delta" exception report with named exceptions is the industry-standard practice. Recommended steps: review agreement changes first, then match counts. — [everythingcloud](https://everythingcloud.com/insights/msp-billing-reconciliation/)
- Dispute avoidance needs a frozen count snapshot per billing period, a per-CI evidence list, and clear rules for proration. Point-in-time counting, as in Halo, is simple but invites "the server was only there 3 days" disputes.

### Gaps
- No primary, methodologically transparent study quantifies MSP billing leakage. The Kaseya and ConnectWise benchmark reports were not reachable.
- r/msp practitioner threads could not be retrieved, so no first-hand dispute anecdotes are included.

## Q3. What features do practitioners praise or wish for? What do these tools NOT do well for a larger enterprise integrator?

### Takeaway
Practitioners value automatic count sync, exception-only review, approval before write-back, and "set and forget" vendor mappings. The tools are built for SMB-focused MSPs: device, user and license counting against a PSA that also does the invoicing. They have weak or no support for attribute-based metrics (vCPU, RAM, EPS, rack U), ERP-centric invoicing (SAP), complex rating, and multi-currency or multi-entity setups.

### Cited Findings
- Praised: working on existing PSA agreements without restructuring, plus an approval gate before PSA changes (Gradient). — [Gradient](https://www.meetgradient.com/billing-reconciliation)
- Praised: G2 reviewers say "easy to manage billing from Manage" (ConnectWise). — [G2 ConnectWise PSA](https://www.g2.com/products/connectwise-psa/reviews)
- Complaint: one Capterra reviewer reports a known issue where agreements and time/tickets cannot be invoiced together. — [Capterra](https://www.capterra.com/p/107931/ConnectWise-Manage/reviews/)
- Complaint: another reviewer calls ConnectWise inventory "cumbersome" and a poor fit for their business model. — [Capterra](https://www.capterra.com/p/107931/ConnectWise-Manage/reviews/)
- Complaints: steep learning curve, cluttered UI, slow at peak, and paid add-ons. Ratings: G2 about 3.9/5 and Capterra about 4.1–4.2/5, with sources disagreeing slightly. — [Flamingo CW review](https://www.flamingo.run/blog/connectwise-psa-review); [Capterra IL](https://www.capterra.co.il/reviews/107931/connectwise-manage)
- Sync tools push quantities but do not verify billing. Separating "sync" from "reconciliation" is the main thing practitioners ask for. — [CloudOlive](https://www.cloudolive.com/resources/view/connect-pax8-to-autotask-or-connectwise-reconcile-revenue-bill-with); [Sync365](https://www.sync365license.com/sync-365-vs-gradientmsp/)

**Enterprise and scale limitations**
- No SAP connector or SAP-to-PSA financial sync was found for ConnectWise, Autotask or HaloPSA.
- ConnectWise's Xero sync can need middleware (Wise-Sync, ConnectBooster) for currency and tax mapping. — [Compare the Cloud](https://www.comparethecloud.net/articles/halo-psa-vs-connectwise-vs-autotask-uk-msps-gbp-billing-uk-tax)
- PSAs typically do not natively handle payment collection or GL reconciliation. — [Alternative Payments](https://www.alternativepayments.io/resources/how-to-integrate-payments-into-psa-systems-the-best-payment-gateway-for-msp-recurring-billing)
- Highly customised billing, multi-currency and large global teams "may hit constraints". HaloPSA is "less battle-tested" for large enterprise MSP operations. — [erpimplementation.eu](https://www.erpimplementation.eu/en/connectwise-halopsa-autotask-superops-psa-msp-comparison-2026/)
- ConnectWise and Autotask support other currencies (for example GBP), but currency, VAT and tax codes need careful configuration. — [Compare the Cloud](https://www.comparethecloud.net/articles/halo-psa-vs-connectwise-vs-autotask-uk-msps-gbp-billing-uk-tax)
- Structural limits:
  - one agreement type per device type (Datto RMM → ConnectWise)
  - automation fails on duplicate catalog lines (AutoElevate)
  - KQM bundles are unsupported in Autotask, and bundle sync is one-way
  - Rewst's prebuilt reconciliation is ConnectWise-only
  - Sources: [Datto](https://rmm.datto.com/help/en/Content/2SETUP/Integrations/3rdPartyIntegrations/ConnectWise.htm); [CyberFOX](https://support.cyberfox.com/psa-ticketing-integrations/connectwise-manage-psa-agreement-billing-sync); [KaseyaOne](https://help.one.kaseya.com/help/Content/Integrations/psa/autotask/autotask-kaseya-quote-manager.htm); [Rewst](https://rewst.io/resources/blog/how-to-automate-psa-software-for-msps/)
- CloudCheckr-style re-rating and chargeback exists, but only for public-cloud bills, not for in-house CMDB CIs. — [AWS Marketplace](https://aws.amazon.com/marketplace/pp/prodview-s3pimhbls2qpm)

### Inferences
- For an enterprise integrator whose contract items are in CRM, prices in SAP and CIs in an in-house CMDB, adopting a PSA mainly to reconcile would duplicate the system of record. The transferable value is the **pattern**, not the product:
  - catalog/service mapping presets
  - quantity source rules per contract line (device type, attribute filter, exclusion group)
  - a minimum or free quantity
  - a period snapshot
  - a billed-vs-actual delta report
  - an approval gate
  - write-back to the billing system (SAP SD/billing plan instead of PSA)
  - drift detection
- The tools do not cover:
  - attribute-based unit derivation (sum of vCPU or GB RAM per customer, rack U, EPS averages or peaks)
  - multi-entity or multi-currency rating
  - integration with SAP pricing conditions
  - man-day (T&M) billing combined with per-CI billing on one contract
  - audit-grade evidence trails
- The client will likely need a custom reconciliation layer between the CMDB, CRM and SAP. MSP tools are useful as a functional reference checklist.

### Gaps
- No independent G2 or Capterra review volume was found for Gradient Synthesize (G2: "not enough reviews").
- No concrete practitioner wish-lists from r/msp or MSPGeek (access blocked).
- No found evidence of any MSP PSA supporting per-vCPU, per-GB-RAM or per-EPS billing natively. This is an absence of evidence, not confirmed absence.
- Scale benchmarks (number of CIs or contracts these tools handle) were not found.
