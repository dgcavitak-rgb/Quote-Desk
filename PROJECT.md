# Quote Desk — PROJECT.md (v3.3.5, 14 Dec 2026)

## Aim
When a partner sends a requirement for tvONE, BrightSign or Green Hippo, every Cavitak user wants to produce the right quote from that requirement on their own, in one app, so that presales are independent and the product lead only steps in to set or adjust prices, approve discounts and read how cases are going.

Success criteria:
1. Independence: presales create, quote (BrightSign), submit (tvONE, Green Hippo), follow up, revise and close a case without calling the lead.
2. Price control: the lead can change any price input (buy price, CF, margin, discount, fixed line price, target price) and the next revision uses it. Nobody else sees cost, CF or margin.
3. Discount approval: every presales or BU head discount request reaches the lead with an alert, is approved or declined in one step, and presales see the result at once.
4. Analysis: the lead sees every case by status, brand, presales, region and age, with pipeline, win rate, margin per revision and reasons for loss, without Excel.
5. Practical scenarios: each one below is handled or has a stated workaround; none ends in a hand-edited quote.

## Users
| Role | Who | Can do | Never sees |
|---|---|---|---|
| Lead | Dipenkumar Gajjar (2 logins) | Everything: prices, margins, CF, approve discounts, Admin | — |
| Presales | 9, by territory | Create cases, instant BrightSign quote at standard price, submit tvONE/Green Hippo, extra lines, ask for discount, follow up, close won/lost | CF, landing, buy price, margin |
| BU head (viewer) | Niket (North), Viraj (Maharashtra), Venu (South + East) — emails pending | See cases in their region, download quote PDF/Excel, ask for discount. No editing | CF, landing, buy price, margin |
| Finance | none yet | Read cases and export | (today the server treats finance like the lead — see limitations) |

Phones for presales, laptop and phone for the lead.

## Tech stack
- One file `index.html` (HTML, CSS, plain JS) + `sw.js` (push alerts), GitHub Pages: https://dgcavitak-rgb.github.io/Quote-Desk/ (repo `dgcavitak-rgb/Quote-Desk`). Deploy = push.
- Supabase `yhzecukifwnlgowmgkrc`, schema `quotedesk`. Every read/write goes through `public.qd_*` SECURITY DEFINER functions; identity from `quotedesk.me()`. Partners from `public.c1_partners` (shared with Cavitak One). BrightSign prices in `public.pricing`.
- CDN: supabase-js 2.45.4, jsPDF 2.5.2, ExcelJS 4.4.0, pdf.js 3.11.174 (reads Calico PDFs). Edge function `qd-push`; pg_cron 09:15 IST daily alerts.

## Page map
| Page | One purpose | Who |
|---|---|---|
| Sign in | Email/username + password; first-time password | All |
| Cases (home) | Everything waiting, open and closed; search, KPIs; on laptop the selected case opens beside the list | All (own / region / all by role) |
| New case | Pick tvONE, BrightSign or Green Hippo | Lead, presales |
| tvONE case | Details → Ports → Calico PDF or CORIOmaster micro → Submit | Lead, presales |
| BrightSign case | Details → Products (player + storage + Wi-Fi) → CMS → Quote | Lead, presales |
| Green Hippo case | Details → what the servers must drive → Submit | Lead, presales |
| Case review | Lead prices, re-quotes, approves discounts; build-up, revisions, quote, PDF/Excel/WhatsApp, terms, extra lines, close, follow-up, history | Lead (presales and BU heads get a view of the quote part) |
| Dashboard | Pipeline, quotes issued, win rate, margin, team, attention list | All (scoped) |
| Library | OEM datasheets and brochures | All |
| Admin | Commercial settings, prices, margin tracking, missing prices, people, quote terms, partners, end-of-sale stock, backup, app errors | Lead |
| CMS rates | Buy prices for BSN.cloud, Korbyt, Pickcel | Lead |

Navigation — phone: bottom tabs Cases · Library · Dashboard · + (New case), hidden inside editors. Laptop: section bar Cases · Library · Dashboard · Admin; list header has New case and Export.

## Glossary (use these words; avoid the ones in brackets)
- **Case** — one enquiry for one brand, numbered BR-ZONE-YYYY-NNNN, e.g. BS-NATIONAL-2026-0003 (not deal, lead, opportunity).
- **Revision (R0, R1…)** — each quote issued on a case; R0 is the first (not version).
- **Quote** — the priced document sent to the partner (not offer, proposal).
- **Partner** — the system integrator we quote to; may be blank for a direct quote (not customer, client).
- **End customer** — who uses the equipment, e.g. Indian Air Force, Prayagraj.
- **Landing** — our cost in rupees: USD × CF, or INR as bought (not cost price, buy price on screen).
- **CF** — conversion factor: landed rupees per US dollar of list price, including duty and freight.
- **Margin** — the % the lead applies: price = landing ÷ (1 − margin). 20% means ÷ 0.80 (not markup).
- **Net margin** — margin left after discount, fixed prices and extra lines; the one name on every screen (not "margin after discount", "after disc.").
- **Floor** — lowest net margin allowed per brand (15%); below it the lead must confirm.
- **Discount** — % off the standard price, always approved by the lead.
- **Build** — one BrightSign line set: player + storage + Wi-Fi, shown as one line ("XT2145 with 128 GB microSD").
- **Extra line** — a custom item (installation, cable kit, freight) with typed price and its own GST rate.
- **Statuses** — Draft · Waiting for lead (submitted) · Returned · Quoted (counts as sent) · Revised · Won · Lost.
- **PO** — partner's purchase order recorded on Won; everything after it is in Kavitech One.
*(Kept as proposed; the lead can change any term at any time.)*

## Data model (schema `quotedesk`)
- `cases` — brand, case_no (`case_seq`, never rolled back), project, partner (id or name, may be blank), partner_state, end customer, bill_from, requirement (`bs_req` builds/cms, `bs_lines`, `gh_req`, `corio`), `extra_lines`, status, follow_up, tender/GeM fields, PO no/date/value, close reason/competitor, payment_terms/delivery_terms, bs_bundle, disc_request_pct/note.
- `quotes` — one per revision: revision, build (lines with usd_each/inr_each, sell_each, fixed, group), list_usd, cf, landing_inr, margin_pct, discount_pct, quote_inr, extras_inr, net_margin_pct, gst_rate, valid_till, created_at (the issue date printed on the quote).
- Catalogue and prices: `public.pricing`, `bs_hardware` (incl. LOCAL-SD/SSD rows), `corio_cards`, `gh_items`, `cms_rates`, `brand_defaults` (margin, CF per brand), `configurations` (parsed Calico PDFs).
- People and system: `members` (role lead/presales/finance/viewer, scope), `presales_territories`, `partner_info`, `settings` (GST, valid_days, terms, branches, warranty, HSN, floors, lead_signature), `audit`, `alerts`, `push_subs`, `resources`, `client_errors`.

## Business rules and formulas
1. Landing per unit = USD × CF (hardware) or INR as bought (local storage, Korbyt, Pickcel). BrightSign-fitted storage adds the fitting charge (SD $5.25, SSD $12) to the player's USD.
2. Unit price = round(landing ÷ (1 − margin) × (1 − discount)) to the rupee. An item with a standard selling price uses round(that price × (1 − discount)) instead (local 64 GB microSD ₹4,999; BrightSign 64 GB microSD ₹9,999; local 256 GB SSD ₹18,000 (cost ₹3,747); BrightSign 256 GB SSD ₹25,000; BrightSign fitting included); its landing still sets net margin. A fixed line keeps its typed price. An extra line uses its typed price.
3. Quote total = Σ unit price × qty (+ extra lines). Net margin = 1 − landing ÷ (quote total − extras).
4. Target price: the lead types a target and the app solves the discount that reaches it.
5. GST 18% on everything; an extra line may carry any rate (5/12/18/28/40). CGST + SGST when partner state = billing branch state, else IGST; split by rate. Billing branch: BrightSign → Ahmedabad (GJ); tvONE, Green Hippo → Bengaluru (KA); Korbyt → Mumbai (later).
6. Validity: each new revision is valid 15 days from its issue date unless the lead sets a date. The issue date never changes on re-download.
7. Admin changes (CF, buy price, margin, floor) apply to new revisions only; issued quotes keep their prices.
8. Presales quote BrightSign instantly at the brand's default margin and CF; tvONE/Green Hippo are priced by the lead. Every presales discount needs the lead's approval.
9. BrightSign CMS: below 25 players no CMS (players run locally). At 25 or more, AP (Author Plus, cloud subscription) and CP (Control Plus, licences, e.g. 3–4) may be quoted. Both are per licence per year, priced from the BrightSign Tier 3 sheet (12 Aug 2026): AP $90.35 (1 yr) to $383.50 (5 yr); CP $38.35 to $162.50. The old BSN.cloud subscription (SB) was retired on 12 Dec 2026, and the current BSN.cloud option now prices from AP. A 25+ project can be "No CMS" when the customer has its own. BrightSign CMS is cloud only: no on-premise option.
10. Every quote states: "Prices are for supply only. Installation, configuration and other services are not included unless listed as a separate line."
11. Won needs PO number, date and value. Lost needs a reason; price/competitor reasons need the competitor.
12. Cost, CF and margin are returned only to the lead (and finance). The lead's signature prints on every quote PDF, whoever downloads it (since 14 Dec 2026).

### Worked example (NAB, BS-NATIONAL-2026-0003, R0, 10 Dec 2026)
15 × XD1036 with 256 GB SSD, CF 120, margin 28.295455%, no discount, partner Mm9 Information (Haryana).
- Landing: XD1036 $523.25 × 120 = ₹62,790; SSD $153.40 × 120 = ₹18,408 → ₹81,198 per set.
- Price: 62,790 ÷ 0.71704545 = ₹87,568; 18,408 ÷ 0.71704545 = ₹25,672 → ₹1,13,240 per set (one line).
- Quote total 15 × 1,13,240 = ₹16,98,600. Landing ₹12,17,970. Net margin 1 − 12,17,970 ÷ 16,98,600 = 28.3%.
- GST: Haryana ≠ Gujarat → IGST 18% = ₹3,05,748. Total with GST ₹20,04,348. Valid till 20 Dec 2026 (set by the lead).

### Calico chassis facts (for the processor recommendation)
- 1U C7-PRO-1200: 6 × 4K@60 inputs and 2 × 4K@60 outputs built in (lead, 25 Dec 2026). Card slots: to be confirmed.
- 2U C7-PRO-2200: 8 × 4K@60 inputs and 4 × 4K@60 outputs built in; slot 10 outputs, slot 11 audio or an input card, slot 12 any input card; fan filter always added; at most 8 outputs (4 built in + 4 in slot 10) and 12 inputs at 4K@60 (lead, 25 Dec 2026).
- 4U: not in the price list yet; slot rules to be confirmed. When the ports exceed the 2U, the app tells presales the Calico 4U is needed and to contact Dipenkumar Gajjar directly (+91 81607 56906, dipen.g@cavitak.com).

## Practical scenarios
Handled: instant BrightSign quote; tvONE via Calico PDF or CORIOmaster micro; Green Hippo sizing; discount request/approve/decline (all brands, BU heads too); return with note; re-quote with fresh validity; expired-quote warning; target and fixed prices; player + storage as one line (local or BrightSign storage); extra lines with own GST; direct quote without partner; per-case terms; GST by branch; tender/GeM fields; won with PO; lost with reason; reopen; copy as new case; reassign a leaver's cases; end-of-sale stock; price-change warning; follow-up alerts.
Not yet: BrightSign CMS CP option and the 25-player rule on screen; linked cases for two-brand projects and part-won orders; duplicate-project warning; PO value vs last quote check; USD quote for SEZ/export (assumed: USD with margin, no CF, GST 0% with LUT note — unconfirmed); Korbyt via Mumbai.

## Decisions and why
- Single HTML file, no build step: one person maintains it; deploy = push.
- All data through database functions: roles and cost hiding enforced on the server.
- After a PO, Quote Desk only records it; order, invoice, dispatch live in Kavitech One.
- Two brands = two linked cases, so one can be won and the other lost.
- Logic is protected; the interface is redesigned as a whole when it changes.

## Known limitations
- Automated tests: 28 checks (worked example first, GST, target and fixed prices, approval, extra lines, branch guard) in the workspace `qd-test/unit.js`, with a private copy in the Project (`claude/tests/`). Not in the public repo because the test data holds partner names and prices.
- Finance role sees lead screens and costs; no finance user exists yet.
- Re-downloading an old quote prints today's terms, warranty, HSN and GSTIN (prices stay correct) — fix soon.
- Prices missing: 24 tvONE, 8 Green Hippo, 28 CMS (Korbyt, Pickcel, on-premise). AP and CP prices are loaded; CP is not yet offered on screen. Pickcel 1-year cloud cost is a stand-in ₹14,092.
- Old function `qd_quote_create_v3` still callable (lead-only).
- Date boxes show the device's date format; many alert/confirm pop-ups.

## Current status
v3.3.5 live; presales Rahul Jain quoting since 14 Dec; other presales not yet signed in. 15 real cases (BrightSign 9, tvONE 5, Green Hippo 1).

## Progress log
- 13 Dec: v3.0 Ledger design and section bar.
- 13 Dec: v3.1 storage per player (local or BrightSign, fitting in cost), AU335 storage.
- 13 Dec: v3.2 extra lines with own GST; real margin per revision; GST split by rate on files.
- 13 Dec: AP and CP prices loaded from the Tier 3 sheet; SB retired; every player and storage price checked against it.
- 13 Dec: v3.3 discount requests on every brand and for BU heads; full code and database audit.
- 14 Dec: v3.3.5 BrightSign CMS cloud only (no on-premise choice in cases or CMS rates).
- 14 Dec: v3.3.4 supply-only term on every quote; selected options keep readable helper text.
- 14 Dec: local 256 GB SSD switched on (₹18,000); BrightSign 256 GB SSD fixed at ₹25,000.
- 14 Dec: v3.3.3 the lead's signature prints on every quote PDF, including presales and BU head downloads.
- 14 Dec: v3.3.2 players sharing one storage item now print as one line each (on screen, PDF, Excel); standard selling price per item (64 GB cards ₹4,999 local, ₹9,999 BrightSign); Rahul's BS-WEST-2026-0006 re-issued as R3, ₹1,98,398.
- 13 Dec: v3.3.1 tests rebuilt; screen GST uses each extra line's rate; "No CMS" kept on save; discount approval keeps fixed prices; quote files refuse an unknown billing branch; extra lines checked before saving; one name per figure (Net margin, Quote).

## Next steps
1. Fix-soon items from the 13 Dec audit (old quotes reprint their own terms; preview and target-price edge cases; style clean-up).
2. BrightSign CMS: offer CP with its quantity, default to no CMS below 25 players.
3. From the lead: glossary corrections, missing prices, BU heads' emails, Mumbai GSTIN.
4. Presales go-live.

## Instruction notes
- "Quoted" means sent to the partner; no separate Sent status.
- Questions and reference screenshots before building; complete copy-ready prompts.
