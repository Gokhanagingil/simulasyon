# Managed-services billing reconciliation: best practices, failure modes and integration patterns

> Method note: WebFetch could not reach any host in this session (mgiresearch.com, inform.tmforum.org, ey.com and ifrs.org all failed DNS under the session's network allowlist). Every finding below comes from search-engine result snippets that point to the cited URL. Primary documents were not opened. Before putting any number in front of customers or auditors, check it against the source. 17 searches were run.

## 1. Revenue leakage in IT/managed services and telecom: causes, size, controls

### Takeaway
Published leakage figures depend heavily on how leakage is defined. The commonly cited ranges are about 0.5–1.2% of revenue for telecom operators under TM Forum's narrow definition, 1–5% of EBITA (EY, per a secondary source), up to 13% when fraud is included, and 10–30% of "potential revenue" in vendor marketing. No reliable IT-managed-services-specific percentage was found. The standard control is a three-way match of contract, delivery and invoice, run before the invoice is issued, plus contract-compliance reviews afterward.

### Cited Findings
- MGI Research defines revenue leakage as "the measurable variance between revenue contractually committed by customers and revenue actually recognized or collected." It publishes a five-part series: why leakage happens, the geography and mechanics of leakage, its real impact, and the path to monetization excellence — [MGI Research series](https://mgiresearch.com/research/revenue-leakage/), [Part 2](https://mgiresearch.com/research/revenue-leakage-series-part-2-why-does-revenue-leakage-happen/), [Part 3](https://mgiresearch.com/research/revenue-leakage-series-part-3-the-geography-and-mechanics-of-revenue-leakage/), [Part 4](https://mgiresearch.com/research/revenue-leakage-series-part-4-the-real-impact-of-revenue-leakage/)
- "About 42% of organizations experience some form of revenue leakage." This is attributed to MGI Research by secondary sources only; the original MGI report was not located — [Workato](https://workato.com/the-connector/revenue-leakage); [Revenue Grid](https://revenuegrid.com/?p=7645)
- EY research reportedly finds that companies lose 1–5% of realized EBITA to leakage each year. Note that this is a share of EBITA, not revenue, and is cited second-hand — [Revenue Grid](https://revenuegrid.com/?p=7645); the EY page on identifying revenue leakage is [EY Belgium](https://www.ey.com/en_be/advisory/revenue-leakage--how-do-you-identify-revenue-leakages-in-your-co) (not opened)
- Oracle states that leakage can cost 10–30% of potential revenue. This is vendor marketing with no attributed study, so treat it as unverified — [Oracle](https://www.oracle.com/growth/revenue-leakage/)
- TM Forum, telecom, narrow definition: a TM Forum Inform post on the latest business-assurance survey reports leakage falling from 1.22% of total revenue in 2021 to 0.52% "today" — [TM Forum Inform](https://inform.tmforum.org/features-and-opinion/the-rising-wave-of-business-assurance-my-reflections-on-tm-forums-latest-survey/)
- Contradicting that trend, Amdocs and another TM Forum member article report that detected plus estimated CSP leakage rose by almost 50% between 2019 and 2021 — [Amdocs](https://www.amdocs.com/insights/blog/tm-forum-survey-uncovers-major-shift-ba-leakage-trends); [TM Forum Inform](https://inform.tmforum.org/features-and-opinion/ai-and-machine-learning-increasingly-integral-to-business-assurance/). The two series are consistent if leakage peaked around 2021 and then fell, but this was not verified.
- An older TMF benchmark puts average measured leakage, excluding fraud, at about 1% — [Commsrisk](https://commsrisk.com/?p=1298). The full TMF RA survey report is at [TMF RA Survey 2017/18 PDF](https://www.tmforum.org/wp-content/uploads/2018/03/TMF_Revenue-Assurance_Survey_201718_v1_1.pdf)
- A survey of 113 CSPs estimated fraud plus leakage at 13.1% of revenue. Commsrisk criticized the figure as high and not comparable with TMF's narrower definition — [TM Forum whitepaper](https://www.tmforum.org/resources/whitepapers/assuring-revenue-using-intelligent-automation); [Commsrisk](https://commsrisk.com/?p=13371)
- KPMG's contract compliance practice reviews outsourcing arrangements, conditional pricing, rebates and discounts to find revenue or cost recovery. KPMG says "recovery of money is not the exception, it is the norm," based on "more than a thousand contract reviews," but publishes no recovery percentage — [KPMG US CCS](https://kpmg.com/us/en/capabilities-services/advisory-services/forensic/contract-compliance-services.html); [KPMG CCS brochure PDF](https://advisory.kpmg.us/kpmg-us/content/dam/kpmg/pdf/2022/contract-compliance-services.pdf); [KPMG UK Contract intelligence](https://kpmg.com/uk/en/insights/advisory/contract-intelligence.html)
- BCG treats revenue assurance as a pricing lever for rapid topline growth — [BCG](https://bcg.com/en-us/capabilities/pricing/achieving-rapid-topline-growth-with-revenue-assurance)
- NetSuite has a general explainer on revenue leakage causes and controls — [NetSuite](https://www.netsuite.com/portal/resource/articles/accounting/revenue-leakage.shtml)
- A vendor's pre-billing validation pattern: when a calculated invoice deviates from a predetermined tolerance, the system flags it for internal review before the customer sees it — [SDCExec / RecVue](https://sdcexec.com/sourcing-procurement/financial-management-software/article/22965876/recvue-how-automated-pricing-and-revenue-systems-eliminate-billing-disputes-in-procurement)
- A practical example of CMDB-driven usage billing: a ServiceNow community question asks how to validate monthly resource-unit billing taken from CMDB network and server records. The replies give only generic accuracy, completeness, timeliness and consistency metrics — [ServiceNow Community](https://www.servicenow.com/community/cmdb-articles/questions-for-conducting-an-effective-cmdb-assessment/ta-p/3022440)

### Inferences
- The leakage causes most relevant to this app follow from MGI's "contracted vs. collected" definition, mapped onto the data flow (CRM → CMDB → timesheets → SAP):
  - (a) Delivered CIs that are missing from the contract, or contract items with no CI mapping. These are unbilled assets.
  - (b) CIs that remain billed after retirement. This is over-billing, which causes disputes and credit notes.
  - (c) Indexation or price escalation that was never applied, because the SAP condition record was not updated on its anniversary date.
  - (d) Discounts that stay active past their end date.
  - (e) Adds, moves and changes (new vCPU or RAM, more EPS) that were delivered through ITSM change but never flowed into billing.
  - (f) Approved man-days that were never invoiced.
  - (g) Prices or quantities overridden by hand without approval.
  - (h) Credit notes and disputes settled without root-cause correction.
- For the app, the "three-way match" should compare (1) the contracted entitlement in CRM, (2) delivered and measured quantities from the CMDB snapshot and timesheets, and (3) the invoiced amount in SAP, as billing document request (BDR) lines or posted billing documents. It should report both directions of variance separately: delivered-not-billed is leakage, billed-not-delivered is dispute risk.
- Use TM Forum's ~0.5–1% (telecom, narrow scope) as a conservative benchmark, and 1–5% of EBITA (EY) as an upper indicator for the business case. Do not quote the 10–30% marketing figures.

### Gaps
- No primary-source leakage percentage specific to IT managed services or outsourcing was found. Nothing citable was found from PwC, GBG or KPMG.
- The original EY 1–5% EBITA study and the MGI 42% figure could not be opened, because the hosts were blocked.
- It is unconfirmed which TM Forum survey edition the 0.52% figure comes from (likely 2023/24).

## 2. CMDB as a billing source: data quality, mapping, ownership, lifecycle, temporality, snapshots

### Takeaway
A CMDB can be a billing source only if each billable CI carries enforced ownership, a standardized lifecycle or operational status, a service and customer relationship, and an effective-dated history. Discovery alone does not provide these. Billing runs should read from a frozen, bi-temporal snapshot so that any past invoice can be reproduced and explained.

### Cited Findings
- CMDB maturity stalls when CI status, ownership and lifecycle are not enforced. The recommended fix is standardized status values (e.g., Active, In Repair, Retired) with lifecycle changes traceable to Change records. Discovery cannot enforce ownership or lifecycle intent — [ServiceNow Community: CMDB maturity fails when CI status, ownership and lifecycle aren't enforced](https://www.servicenow.com/community/itom-forum/why-cmdb-maturity-fails-when-ci-status-ownership-and-lifecycle/m-p/3453623); [related thread](https://www.servicenow.com/community/itsm-forum/cmdb-maturity-fails-when-ownership-and-lifecycle-aren-t-enforced/m-p/3456275)
- Ownership models: owners should be assigned for application records, infrastructure CIs and data-quality oversight, with responsibility spread across roles rather than concentrated in the platform team. Another post warns that "shared ownership often ends up as no ownership" — [ServiceNow Community: CMDB data ownership models](https://www.servicenow.com/community/architect-blog/cmdb-data-ownership-models/ba-p/3548076); [CMDB & CSDM governance](https://www.servicenow.com/community/developer-blog/cmdb-amp-csdm-governance-on-the-servicenow-platform/ba-p/3505330)
- A CMDB can "look complete" and still fail during incidents, because completeness metrics differ from correctness — [ServiceNow Community thread](https://www.servicenow.com/community/cmdb-forum/why-does-our-cmdb-look-complete-but-still-fail-during-incidents/td-p/3453823)
- ServiceNow's CMDB Data Foundations dashboard tracks CI freshness (staleness), duplicates and naming conventions for third-party imports — [ServiceNow Docs (Yokohama)](https://www.servicenow.com/docs/bundle/yokohama-servicenow-platform/page/product/configuration-management/concept/cmdb-data-foundations-dashboard.html)
- The HAM data-quality dashboard flags CIs missing ownership or key attributes, and outdated or duplicate CIs — [ServiceNow Docs](https://www.servicenow.com/docs/r/EdiPWhlSAqBiE0AMK4k9bQ/WltJ4IpgGwkg49qLUGZJlA)
- CI ownership and environment data increasingly drive automated routing and change approvals, which raises the cost of ownership errors — [ServiceNow Community: CMDB as AI infrastructure](https://www.servicenow.com/community/architect-blog/the-cmdb-as-ai-infrastructure/ba-p/3554163)
- AWS argues the CMDB delivers value only when processes feed it, rather than as a standalone tool — [AWS blog](https://aws.amazon.com/blogs/migration-and-modernization/ask-not-what-your-cmdb-can-do-for-you-ask-what-you-can-do-for-your-cmdb)
- Bi-temporal modeling tracks valid time (when a fact was true) and transaction time (when the system knew it), which makes complete audit trails possible. SQL:2011 has constructs for this — [Wikipedia: Bitemporal modeling](https://en.wikipedia.org/wiki/Bitemporal_modeling)
- Orb, a billing vendor, says the two clocks "frequently disagree" and cause irreproducible invoices and shifting revenue. Its example is an invoice issued at $1,200 that should have been $1,500 under the effective-time view. Superseded events are archived rather than deleted, because a delete makes it impossible to answer auditors about why invoice numbers changed — [Orb: Two clocks of billing](https://www.withorb.com/blog/two-clocks-of-billing)
- Redgate primer: updating a transaction row in place destroys the audit trail, so an offset transaction should be issued instead. It also recommends cutoff-date rules after which records cannot change — [Redgate Simple Talk](https://www.red-gate.com/simple-talk/databases/sql-server/t-sql-programming-sql-server/a-primer-on-managing-data-bitemporally/)
- A patent describes re-running a past billing run after a rate fix to publish an amendment to a prior month's results — [USPTO 11727453](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11727453)
- XTDB describes "time-travel" queries that pin both time axes to reconstruct the data state at decision time — [XTDB](https://www.xtdb.com/discover/temporal-orchestration)

### Inferences
- Billability predicate per CI per day. A CI is billable when all of the following hold:
  - `ownership = managed_by_us` (not customer-owned or customer-managed). The ServiceNow sources stress enforced ownership.
  - The lifecycle state is in the billable set (e.g., installed or in service). Stages such as ordered, in build, retired and disposed are excluded.
  - A valid `CI → business service → contract item → customer` path exists on that date.
  - The CI is not flagged as a duplicate or stale (last discovery older than N days).
- Anything that fails one of these checks becomes an exception, not a silent exclusion.
- Proration needs effective-dated attributes (`valid_from` / `valid_to` on vCPU, RAM, rack U and EPS) as well as state-transition timestamps. Driving lifecycle changes from Change records, as the ServiceNow sources recommend, provides both the date and the evidence.
- Snapshot pattern:
  - At period close, materialize an immutable `billing_snapshot(period, snapshot_id, as_of_txn_time)` that copies the CI attributes and relationships the run used, including FDW-read values, because remote tables keep changing.
  - Store the snapshot ID on every invoice line.
  - Late corrections go in as new versions plus delta (true-up) lines in the next period, never as in-place edits. This follows the Orb and Redgate patterns.
- Monitor data quality with the dimensions the ServiceNow dashboards use: freshness, duplicates, missing owner, missing service relationship. Show these as pre-run gates on the billing cockpit.

### Gaps
- No official ServiceNow (or other vendor) documentation on using the CMDB directly as a billing or chargeback source was found. ServiceNow's Financial Management / TBM cost-allocation guidance would be the next place to look.
- No primary source was found that quantifies CMDB accuracy rates (e.g., percentage of CIs with wrong owner or status).

## 3. Dispute/approval workflow and customer experience

### Takeaway
Good practice is a pre-invoice statement that breaks the invoice down by service, with line-level evidence (the CI list or timesheet entries), formal customer sign-off before posting, a structured dispute record that pauses collections, and true-up or credit lines in later periods instead of reissuing invoices. SLA penalties and credits are price concessions, and therefore variable consideration under IFRS 15.

### Cited Findings
- Pre-bill tolerance check: when a calculated invoice deviates beyond a set tolerance, it is held for internal review before it reaches the customer — [SDCExec / RecVue](https://sdcexec.com/sourcing-procurement/financial-management-software/article/22965876/recvue-how-automated-pricing-and-revenue-systems-eliminate-billing-disputes-in-procurement)
- Per-service statements: Cimpl (Upland) splits one invoice into "User Statements" per service. A user can dispute a statement line, which notifies the person who can resolve it — [Upland Cimpl help](https://help.uplandsoftware.com/cimpl/en-us/Self-Service/Dispute%20an%20Invoice.htm)
- Ordway marks a disputed invoice as "Disputed" and pauses dunning and collection. Its write-ups also cover accounts-receivable challenges specific to usage-based billing — [Ordway glossary](https://ordwaylabs.com/resources/glossary/what-is-a-dispute-in-saas-finance.md); [Ordway blog](https://ordwaylabs.com/blog/accounts-receivable-challenges-usage-based-billing)
- A dispute record should capture the disputed item, the customer's reason, supporting evidence, the response owner and a target date, so that each exception is linked to evidence, a reviewer decision and a resolved next action — [Invoicera](https://www.invoicera.com/blog/billing-operations/invoice-dispute-resolution-workflow/)
- Under commitment contracts, true-up invoices for shortfalls often lead to disputes, particularly when some products are excluded from the commitment — [Ordway FAQ](https://ordwaylabs.com/faqs/accounts-receivable-challenges-usage-based-billing-qa/)
- The VITA (Virginia IT Agency) rebilling guides describe an agency portal where a dispute ticket can be raised against any invoice line. This is a public-sector IT shared-services precedent close to managed-services chargeback — [VITA Agency Rebilling Guide](https://www.vita.virginia.gov/media/vitavirginiagov/services/pdf/tems/VITA-Agency---Rebilling-User-Guide.pdf); [VITA Billing Rebilling Guide](https://www.vita.virginia.gov/media/vitavirginiagov/services/pdf/tems/VITA-Billing---Rebilling-User-Guide.pdf)
- Oracle C2M/CCB documents a "Manage Billing Disputes" business process (utility billing), a reference process model for dispute lifecycle states — [Oracle docs v2.7](https://docs.oracle.com/cd/F28211_01/DOC/4.2.2.8%20C2M.v2.7.CCB.Manage%20Billing%20Disputes.pdf)
- IFRS 15: consideration can be less than the contract price when the entity offers a price concession, which makes it variable consideration. Estimates are included only to the extent that a significant revenue reversal is not highly probable. The illustrative examples include "Example 20 — Penalty gives rise to variable consideration" — [IFRS 15 (ifrs.org)](https://www.ifrs.org/content/dam/ifrs/publications/html-standards/english/2025/issued/ifrs15.html); [IFRS 15 Illustrative Examples](https://www.ifrs.org/content/dam/ifrs/publications/html-standards/english/2025/issued/ifrs15-ie.html); [KPMG IFRS 15 handbook §3.1 Variable consideration](https://assets.kpmg.com/content/dam/kpmg/be/pdf/2022/handbook-revenue-IFRS15.pdf)

### Inferences
- Recommended "mutabakat" (pre-invoice reconciliation) package per customer per month:
  1. A summary by business service and contract item, showing quantity, unit price, discount and amount, with variance versus last month and versus the contract baseline.
  2. Drill-down from each line to the CI list (CI name, attribute values, effective dates, prorated days) or to timesheet entries (person or role, date, task or change ticket).
  3. SLA credits shown as separate negative lines that reference the SLA report.
  4. Prior-period adjustments and true-ups shown separately, each with its reason.
  5. A sign-off status with timestamp and approver identity.
- Customer approval should be line-level: accept, or dispute with a reason code. Undisputed lines can go to SAP while disputed lines are held. This needs separate SAP BDR items, or a split into separate BDRs, so that partial release is possible.
- Net SLA credits into the invoice as negative condition lines or credit-memo request items, not as a reduced unit price. This keeps the gross price and the concession visible for IFRS 15 variable-consideration estimates and for audit.

### Gaps
- No managed-services-specific (as opposed to SaaS or telecom) source on customer-facing usage statements or "mutabakat" practice was found.
- No source covered the accounting treatment of SLA credits specifically in IT outsourcing, such as estimating expected credits at inception versus each period.

## 4. SAP integration patterns for externally rated billing

### Takeaway
On S/4HANA, the native entry point for amounts rated outside SAP is the External Billing Document Request (EBDR / BDR). It is fed through the SOAP service BillingDocumentRequest_In (SAP_COM_0120) or the external BDR integration scenario (SAP_COM_0176), or uploaded from Excel. It appears in the billing due list, is approved in "Manage Billing Document Requests," can optionally pass through a preliminary billing document, and is then billed. Prices and discounts can be read from SAP through API_SLSPRICINGCONDITIONRECORD_SRV. On ECC, or when Debit Memo Requests are used, the pattern is a DMR/CMR followed by BAPI_BILLINGDOC_CREATEMULTIPLE, which has many known quirks. SAP Convergent Invoicing (FI-CA / BRIM) is the alternative for high-volume usage.

### Cited Findings
- External systems send billing data through BillingDocumentRequest_In (communication scenario SAP_COM_0120, Billing Integration) or BillingDocumentRequestRequest_In (SAP_COM_0176, External Billing Document Request Integration) — [SAP KBA 3648939](https://userapps.support.sap.com/sap/support/knowledge/en/3648939); [SAP Cloud SDK – Billing Document Request service](https://help.sap.com/doc/505cd8d2cbd340a38eeae8b63b5df753/1.0/en-US/modules/_sap_cloud_sdk_vdm_billing_document_request_service.html)
- The SOAP BillingDocumentRequest_In does not support $batch. For batch scenarios on S/4HANA Cloud Public Edition, SAP points to OData API_BILLING_DOCUMENT_SRV — [SAP KBA 3754817](https://userapps.support.sap.com/sap/support/knowledge/en/3754817)
- An EBDR holds billing data from an external system and appears in the billing due list alongside other SD documents. It can be created from a pre-delivered Excel template or in the Create Billing Documents app — [SAP Learning: Understanding Special Types of Settlement](https://learning.sap.com/courses/configuring-billing-in-sap-s-4hana-sales/understanding-special-types-of-settlement_e06602b0-3017-4b8a-beb6-d7c95b41a43d)
- Preliminary Billing Documents (PBDs) sit between the reference document and the final invoice and are finalized in "Manage Preliminary Billing Documents." In S/4HANA Public Cloud the standard approval workflow applies only to PBDs; final billing documents have no standard workflow before they post to accounting. EBDR approval is handled in "Manage Billing Document Requests" — [SAP KBA 3422675](https://userapps.support.sap.com/sap/support/knowledge/en/3422675); [SAP KBA 3602871](https://userapps.support.sap.com/sap/support/knowledge/en/3602871); [SAP Learning](https://learning.sap.com/courses/configuring-billing-in-sap-s-4hana-sales/understanding-special-types-of-settlement-1)
- Known EBDR and PBD issues:
  - Currency cannot be changed on a PBD created from an Excel-uploaded BDR — [SAP KBA 3645380](https://userapps.support.sap.com/sap/support/knowledge/en/3645380)
  - An EBDR without a reference to the original sales order can break the document flow — [SAP KBA 3343875](https://userapps.support.sap.com/sap/support/knowledge/en/3343875)
  - Finalizing a PBD can unexpectedly trigger supplier invoice creation — [SAP KBA 3841469](https://userapps.support.sap.com/sap/support/knowledge/en/3841469)
  - There are known issues with an EBDR for a credit memo — [SAP Community blog](https://community.sap.com/t5/enterprise-resource-planning-blog-posts-by-sap/issues-related-to-external-billing-document-request-for-credit-memo/ba-p/12843542)
- OData read-side gotchas for billing documents:
  - Filtering A_BillingDocumentItem by ReferenceSDDocument can return nothing because of leading-zero padding — [SAP KBA 3730477](https://userapps.support.sap.com/sap/support/knowledge/en/3730477)
  - Large unfiltered item reads time out; use $top=1000 paging — [SAP KBA 3509792](https://userapps.support.sap.com/sap/support/knowledge/en/3509792)
  - The Test Billing Document Request API can return VF016 ("document is not relevant for billing") — [SAP KBA 3326970](https://userapps.support.sap.com/sap/support/knowledge/en/3326970)
- SAP Learning covers the OData APIs used to read billing documents — [SAP Learning: OData APIs in Billing](https://learning.sap.com/learning-journeys/exploring-functions-and-innovations-in-sap-s-4hana-sales/identifying-odata-apis-for-billing-documents_b8ff7d91-8045-4881-a057-728ba4b23978)
- Pricing read, API_SLSPRICINGCONDITIONRECORD_SRV:
  - It provides CRUD on condition records, validity, scales and supplements. Read through the entity `A_SlsPrcgCndnRecdValidity` with `$select`/`$filter`, following the condition table's field list — [SAP KBA 3521811](https://userapps.support.sap.com/sap/support/knowledge/en/3521811)
  - SAP suggests it as a workaround for retrieving condition type, price and valid-from/valid-to — [SAP KBA 3517132](https://userapps.support.sap.com/sap/support/knowledge/en/3517132)
  - Known bugs: on Public Cloud, `ConditionValidityStartDate`/`EndDate` can return incorrect values — [SAP KBA 3634560](https://userapps.support.sap.com/sap/support/knowledge/en/3634560); on Private Cloud, a POST does not update `MaximumConditionAmount` — [SAP KBA 3778297](https://userapps.support.sap.com/sap/support/knowledge/en/3778297)
  - "Manage Prices – Sales" (F4111) cannot handle supplements, which require VK12 — [SAP KBA 3790186](https://userapps.support.sap.com/sap/support/knowledge/en/3790186)
  - A community thread covers external access to F4111 data — [SAP Community Q&A (Feb 2025)](https://community.sap.com/t5/enterprise-resource-planning-q-a/manage-prices-sales-f4111-access-the-data-externally/qaq-p/14018499)
  - A third-party connector exists — [Ballerina connector](https://central.ballerina.io/ballerinax/sap.s4hana.api_slspricingconditionrecord_srv/0.3.0)
- A blog shows triggering a sales price approval workflow through OData, which is relevant for controlled maintenance of escalated prices — [SAP Community blog](https://community.sap.com/t5/enterprise-resource-planning-blog-posts-by-sap/trigger-sales-price-approval-workflow-using-odata-service/ba-p/13569347)
- BAPI_BILLINGDOC_CREATEMULTIPLE known issues:
  - Header texts are missing when billing from existing debit memo requests — [SAP KBA 2036009](https://userapps.support.sap.com/sap/support/knowledge/en/2036009)
  - VF014 on multi-line invoices when a billing block is set in VOV8 — [SAP KBA 3651911](https://userapps.support.sap.com/sap/support/knowledge/en/3651911)
  - The credit control area (VBRK-KKBER) is not filled — [SAP KBA 3748417](https://userapps.support.sap.com/sap/support/knowledge/en/3748417)
  - Conditions cannot be added item by item — [SAP KBA 3453921](https://userapps.support.sap.com/sap/support/knowledge/en/3453921)
  - Items are duplicated with the wrong quantity — [SAP KBA 2859538](https://userapps.support.sap.com/sap/support/knowledge/en/2859538)
  - One debit memo is created for several DMRs; the fix is a Fiori billing setting that gives one billing document per due-list item — [SAP KBA 3763815](https://userapps.support.sap.com/sap/support/knowledge/en/3763815)
- Usual sequence: create the debit or credit memo request first, then bill against it with BAPI_BILLINGDOC_CREATEMULTIPLE or BAPI_BILLINGDOC_CREATE. In CRM service billing, a debit memo request is created in ECC for each service transaction — [SAP Community](https://community.sap.com/t5/application-development-and-automation-discussions/bapi-for-creating-billing-document/m-p/1509741); [SAP Help (CRM 7.0)](https://help.sap.com/saphelp_crm70/helpdata/EN/46/94adc087bd13eae10000000a155369/content.htm)
- S/4HANA service billing configuration is covered in SAP Learning — [Configuring Service Billing](https://learning.sap.com/courses/performing-basic-customizing-for-service-in-sap-s-4hana-and-sap-s-4hana-cloud-private-edition-de/configuring-service-billing)
- Convergent Invoicing alternative: SAP describes Omnichannel Convergent Billing (1MC) in S/4HANA Cloud Public Edition as the path for usage/consumption-based billing — [SAP Learning: Describing Omnichannel Convergent Billing (1MC)](https://learning.sap.com/courses/implementing-sap-s-4hana-cloud-public-edition-sales-automation-and-analytics/describing-omnichannel-convergent-billing-1mc-_e8281711-58ac-4058-93e3-f9fb65eb4537); [SAP blog: Convergent billing](https://blogs.sap.com/2021/08/17/convergent-billing/)

### Inferences
- Recommended pattern for the app:
  1. Read unit prices and customer discounts from SAP using API_SLSPRICINGCONDITIONRECORD_SRV, filtered by condition type, customer and material, with validity on the billing period. Cache them in the app's period snapshot. Because of KBA 3634560, cross-check validity dates.
  2. Rate, reconcile and approve inside the app.
  3. Post one EBDR per customer and contract per period with SAP_COM_0176, with item-level references (CRM contract item, business service, snapshot ID) in reference fields or texts.
  4. Let SAP pricing redetermine, or pass prices as manual conditions according to an agreed "price authority" rule. Decide this explicitly: if the app passes rated amounts, SAP becomes a booking system; if SAP redetermines, the app's preview can differ from the posted invoice. Either way, reconcile the posted billing documents back through API_BILLING_DOCUMENT_SRV, which completes the third leg of the three-way match.
- Use separate EBDR or credit-memo request types for SLA credits, true-ups and dispute credits. Use billing blocks to hold disputed lines (watch for VF014).
- Make the send idempotent: use an external reference key per (customer, contract, period, version). EBDR SOAP has no $batch, and duplicates are a known BAPI issue.
- Reading prices or KONV/PRCD_ELEMENTS directly over PostgreSQL FDW against the SAP database is not supported and bypasses authorization. Use the released APIs and expose them through an MCP server for read-only price lookup.
- Choose Convergent Invoicing / BRIM only if volumes are very high (millions of usage events) or if prepaid or partner settlement is needed. Monthly CI-count billing for an IT integrator fits SD with EBDRs.

### Gaps
- No full SAP Help Portal / Business Accelerator Hub page for the EBDR API field structure was retrieved (blocked fetch). IDoc types (e.g., for SD_BILLING / external billing data), standard billing plan (periodic billing) details and KONV→PRCD_ELEMENTS migration notes were not verified in this session.
- No head-to-head SAP source comparing EBDR versus Convergent Invoicing was found.

## 5. Controls and compliance: SOX/ITGC, segregation of duties, audit trail, IFRS 15/ASC 606

### Takeaway
Billing-cycle controls center on segregation between sales and accounting, approval of price and discount changes, reconciliation of the billing system to the GL, and ITGCs (access, change, operations) that make automated controls reliable. On revenue, monthly managed services are usually a series of distinct services. Usage-variable fees can be recognized as invoiced, using the right-to-invoice practical expedient, or allocated to the period through the variable-consideration allocation exception, provided the fee tracks the value transferred.

### Cited Findings
- Key quote-to-cash SOX controls include segregation of duties, billing accuracy, pricing and discount approvals, and reconciliation of the revenue system. Sales and accounting should be segregated — [DealHub glossary](https://dealhub.io/glossary/sox-controls/); [CBIZ on SOX 404(b) contract controls](https://www.cbiz.com/?p=17174)
- ITGCs cover access management, change management and operations — [Wolters Kluwer (May 2026)](https://www.wolterskluwer.com/en/expert-insights/itgc-sox-the-foundations)
- An automated control is unreliable if the change-management ITGC is broken — [SmartSuite RCM guide](https://www.smartsuite.com/guides/internal-controls-risk-control-matrix-control-testing)
- Material weaknesses often stem from lacking separation between development and production access — [KPMG: Importance of IT controls in ICFR (2024)](https://advisory.kpmg.us/kpmg-us/content/dam/kpmg/pdf/2024/kpmg-importance-of-it-controls-in-icfr-final.pdf)
- KPMG's 2025 ICFR guide and its 2026 "future of SOX" webcast deck are current Big-4 references (not opened) — [KPMG ICFR 2025](https://kpmg.com/kpmg-us/content/dam/kpmg/frv/pdf/2025/internal-control-over-financial-reporting.pdf); [KPMG Future SOX 2026](https://kpmg.com/kpmg-us/content/dam/kpmg/pdf/2026/future-sox-webcast-slides.pdf)
- PCAOB AS 2315.32: controls that rely mainly on segregation of duties or leave no documentary evidence cannot be sample-tested and are tested by observation and inquiry, which is an argument for system-enforced, logged approvals — [SmartSuite](https://www.smartsuite.com/guides/internal-controls-risk-control-matrix-control-testing)
- Typical application controls: approval workflows, posting restrictions and duplicate-invoice prevention. Detective controls include reconciliations and audit logs — [Umbrex GRC playbook](https://umbrex.com/resources/governance-risk-and-compliance-system-playbook/internal-controls-and-sox-compliance/); [Cherry Bekaert](https://www.cbh.com/insights/articles/what-are-sox-controls-common-types-and-implementation-tips/)
- An SAP GRC SOX checklist covers SoD rule sets in SAP — [NTT](https://services.global.ntt/insights/blog/the-sap-grc-sox-compliance-checklist)
- ASC 606-10-55-18: revenue can be recognized in the amount the entity has a right to invoice when that amount corresponds directly with the value to the customer of performance to date — [PwC Viewpoint TRG](https://viewpoint.pwc.com/dt/us/en/fasb_financial_accou/trg_revenue/trg_revenue_US/practical_expedient___1_US.html); [Deloitte Roadmap C.7](https://dart.deloitte.com/USDART/home/codification/revenue/asc606-10/roadmap-revenue-recognition/appendix-c-summary-issues-addressed-in/c-7-step-5-recognize-revenue). The IFRS 15 equivalent is paragraph B16 — [IFRS 15](https://www.ifrs.org/content/dam/ifrs/publications/html-standards/english/2026/issued/ifrs15.html)
- Series guidance, ASC 606-10-25-14(b) / IFRS 15 22(b): stand-ready or recurring services are typically a series of distinct services. If the series test is met, variable fees can use the allocation exception (ASC 606-10-32-40 / IFRS 15 para 85) or the invoice practical expedient, depending on payment terms — [Deloitte: Cloud-based/hosted software with variable consideration](https://dart.deloitte.com/USDART/home/publications/deloitte/industry/technology/technology-alerts-applying-revenue-standard/cloud-based-hosted-software-variable-consideration); [Deloitte: outcome-based pricing in agentic AI](https://dart.deloitte.com/USDART/tree/vsid/954582)
- The TRG concluded that the invoice practical expedient can be used even when prices or rates change over the term, if the changes reflect the value to the customer. Escalating fee structures need assessment first — [PwC Viewpoint TRG](https://viewpoint.pwc.com/dt/us/en/fasb_financial_accou/trg_revenue/trg_revenue_US/practical_expedient___1_US.html); [TRG Agenda Paper 40](https://www.ifrs.org/content/dam/ifrs/meetings/2015/july/trg-rev/rev-rec/ap40-measuring-progress.pdf)
- Differences between US GAAP and IFRS on revenue — [Deloitte Roadmap Appendix A](https://dart.deloitte.com/USDART/home/codification/revenue/asc606-10/roadmap-revenue-recognition/appendix-a-differences-between-us-gaap/appendix-a-differences-between-us-gaap)
- Further Big-4 handbooks on these topics — [KPMG IFRS 15 handbook](https://assets.kpmg.com/content/dam/kpmg/be/pdf/2022/handbook-revenue-IFRS15.pdf); [EY Financial Reporting Developments, ASC 606 (Sept 2023)](https://www.ey.com/content/dam/ey-unified-site/ey-com/en-us/technical/accountinglink/documents/ey-frdbb3043-09-12-2023.pdf)
- Deloitte also has a TMT industry section — [Deloitte Roadmap 6.5 TMT](https://dart.deloitte.com/USDART/tree/vsid/442815)

### Inferences
- SoD matrix for the app, enforced in roles and logged:
  - Contract or price master maintainer (CRM/SAP conditions) is separate from the billing run operator.
  - The operator who proposes exceptions and overrides is separate from the internal approver (finance).
  - The internal approver is separate from the person who posts to SAP, which should be a technical user triggered only by an approved state.
  - Dispute resolver (account manager) is separate from credit-memo approver.
  - Nobody may both edit CMDB billable attributes and approve the invoice that uses them.
- Audit trail requirements:
  - Immutable event log of state transitions (draft → reconciled → internally approved → customer approved → posted → disputed or credited), with user, timestamp, before/after values and reason code.
  - Snapshot ID and SAP document numbers stored on each line.
  - Override and approval evidence stored in-system so controls can be sample-tested (AS 2315.32).
- ITGC: the billing rules (proration, billability predicate, rounding) are automated controls, so changes to them go through change management with separate dev and prod environments and versioned rule sets. Each invoice should record the rule version it used.
- IFRS 15 treatment for this business:
  - Monthly managed services (servers, DB instances, EPS) are likely a series of distinct daily or monthly services.
  - Usage-driven quantity changes and SLA credits are variable consideration that relates to the month's service. The B16 practical expedient or the para 85 allocation exception generally lets revenue follow the monthly bill.
  - Escalation clauses and up-front discounts need assessment. If a discount is front-loaded, invoice amounts may not track value.
  - Man-day T&M is typically recognized as delivered.
  - Unbilled but delivered amounts at period end (e.g., awaiting customer approval) need a contract asset or unbilled-receivable accrual. The app should therefore produce an accrual report at close for approved-but-not-posted and pending-approval lines.
- Under SOX and IFRS 15, customer approval is not a precondition for revenue. The app should not let a pending "mutabakat" delay period-end accrual.

### Gaps
- The exact IFRS 15 text (paras 22–23, 50–59, 85, B16) could not be fetched. The text above is cited via search snippets and secondary Big-4 summaries.
- No billing-specific SOX source on credit-memo approval thresholds or invoice-adjustment controls was found.
- Turkish-specific requirements (TFRS 15, which mirrors IFRS 15; e-Fatura / GİB requirements for corrections and returns; VUK document retention) were not researched in this scope.

## 6. UX patterns for finance/billing operations tools

### Takeaway
Little authoritative UX research specific to billing operations was found. Vendor patterns point to tolerance-based exception flags before invoicing, evidence-linked exceptions with an owner and next action, per-service breakdowns, and explicit disputed states. The design below therefore rests mostly on inference from the control and leakage findings above.

### Cited Findings
- Tolerance-based pre-bill exception flagging routes only deviating invoices to human review — [SDCExec / RecVue](https://sdcexec.com/sourcing-procurement/financial-management-software/article/22965876/recvue-how-automated-pricing-and-revenue-systems-eliminate-billing-disputes-in-procurement)
- An "invoice exception connected to evidence, a reviewer decision and a resolved next action," with owner and target date, is the unit of work — [Invoicera](https://www.invoicera.com/blog/billing-operations/invoice-dispute-resolution-workflow/)
- Per-service statement breakdown with line-level dispute and routing to the resolver — [Upland Cimpl](https://help.uplandsoftware.com/cimpl/en-us/Self-Service/Dispute%20an%20Invoice.htm)
- A Zapier template that alerts support when usage updates threaten billing gaps — an example of event-driven exception surfacing — [Zapier](https://zapier.com/templates/details/customer-support-ops-prevent-billing-gaps-from-usage-updates)
- Billing reproducibility and "why did this number change" explanations depend on storing both time axes and never deleting superseded data — [Orb](https://www.withorb.com/blog/two-clocks-of-billing)

### Inferences
- Exception-first worklist. The home screen is a per-period count of open exceptions, grouped by type:
  - billable CI with no contract item
  - contract item with zero CIs
  - CI with no owner, stale or duplicate
  - price or discount validity expiring or expired
  - escalation date passed without a new condition
  - quantity variance versus last month above X% or Y amount
  - man-days not mapped to a contract
  - SAP posting error
  
  Clean customers go straight to "ready for approval."
- Variance column on every line, versus last month and versus contract baseline, with sparkline-style history. Reason codes are required to accept a variance above tolerance.
- Explainability panel for each line, built from the snapshot: formula (quantity × unit price × (1 − discount) × proration days / days in month), source of each factor (CI IDs, SAP condition record and validity, CRM contract item), rule version and snapshot ID.
- Bulk actions: accept all in-tolerance lines, assign exceptions to an owner, apply a reason code to a selection, send the "mutabakat" to many customers. Every bulk action is written to the audit log line by line.
- Progressive disclosure: customer → contract or service → line → CI list. Keep customer-facing statements to the first two levels with an export of the CI list.
- Period cockpit with gates: data-quality gate → rating → internal approval → customer approval → SAP posting → posted-vs-approved reconciliation. Each gate shows a count and a blocker list.

### Gaps
- No primary UX research (e.g., Nielsen Norman Group, or design systems such as SAP Fiori guidelines for worklists and "exception-based" floorplans) was retrieved. SAP Fiori design guidelines for list report / worklist floorplans would be the natural authoritative source to check.
- No published usability data on billing-operations tools was found.
