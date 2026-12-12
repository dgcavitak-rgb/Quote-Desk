# Quote Desk — PROJECT.md

## Ultimate aim
When a partner sends a requirement for tvONE, BrightSign or Green Hippo, every Cavitak user wants to produce the right quote from that requirement on their own, in one app, so that presales are independent and the product lead only steps in to set or adjust prices, approve discounts and read how cases are going.

Success criteria (checkable):
1. Independence: presales create, quote (BrightSign), submit (tvONE, Green Hippo), follow up, revise and close a case without calling the lead; the lead is needed only for pricing tvONE/Green Hippo and for discounts.
2. Price control: the lead can change any price input (buy price, CF, margin, discount, a fixed line price, target price) and every quote after that uses it; nobody else sees cost or margin.
3. Discount approval: a presales discount request reaches the lead with an alert, is approved or declined in one step, and the result is visible to presales at once.
4. Analysis: the lead sees every case by status, brand, presales, region and age, with pipeline, win rate, margin and reasons for loss, without exporting to Excel.
5. Practical scenarios: every scenario in the coverage list below is either handled in the app or has a stated workaround; none ends in a dead end or a hand-edited quote.

## Practical scenario coverage (13 Dec 2026)
Handled: instant BrightSign quote; tvONE via Calico PDF or CORIOmaster micro; Green Hippo sizing; discount request/approve/decline; return to presales with note; re-quote with new revision and fresh validity; expired quote warning; target price and fixed line prices; player+storage as one line; direct quote without partner; per-case payment/delivery terms; GST by billing branch; tender/GeM fields; won with PO; lost with reason and competitor; reopen; copy as new case; reassign a leaver's cases; BU head view-only; end-of-sale stock; price-change warning; follow-up reminders and phone alerts.
Partly handled: PO value different from quote (recorded, not compared); price list change after a quote (warning only); tvONE fixed price (target price only); offline or weak signal (error message, no draft queue).
Missing: extra line items (installation, cables, freight, services, custom item); one project needing two brands in one quote; part-won / split orders; same project entered twice by two presales (duplicate check); quote in USD for SEZ/export; Korbyt (Mumbai branch); proforma from a won case.

## Decisions from the product lead (13 Dec 2026)
- After a PO, Quote Desk only records it: closing a quoted case as won asks for the partner's PO number (and date, value). Order processing, invoicing and dispatch stay in the Kavitech One app. No proforma, no app billing.
- A project with two brands is two linked cases (one per brand), each with its own quote, branch and GST, so one can be won and the other lost. This also covers part-won orders.
- Extra line items: presales can add them with a typed selling price (e.g. a cable kit per player, installation charges); the lead sees and can change them. Each line carries its GST rate (18% or 28%) and HSN/SAC.
- Storage: every player offers storage, either BrightSign-supplied or locally procured; the quote shows player and storage as one line (e.g. "XT2145 with 128GB microSD"). Local storage items and their INR cost are still to be added.
- Scenarios to handle: part-won (via linked cases), quote in USD, duplicate project warning, PO value vs last quote check.
- Assumed until confirmed: a USD quote prices cost in USD with margin and no CF, and shows GST 0% with an SEZ/LUT note.

## Users
- Product lead (Dipenkumar Gajjar): prices tvONE and Green Hippo, approves BrightSign discounts, sets prices, terms and floors, sees margins. Laptop and phone.
- Presales (8, by territory): create cases, quote BrightSign themselves, submit tvONE/Green Hippo, follow up, close won or lost. Mostly phone.
- BU heads (Niket = North, Viraj = Maharashtra, Venu = South + East): view only, quote values without margins.
- Finance: reads cases and exports.

## Tech stack
- One file `index.html` (HTML, CSS, plain JavaScript) plus `sw.js` for phone alerts, on GitHub Pages: https://dgcavitak-rgb.github.io/Quote-Desk/ (repo `dgcavitak-rgb/Quote-Desk`).
- Supabase project `yhzecukifwnlgowmgkrc`: schema `quotedesk`, every read and write through `public.qd_*` SECURITY DEFINER functions; identity from `quotedesk.me()`. Partner list `public.c1_partners` shared with Cavitak One.
- Libraries from CDN: supabase-js, jsPDF, ExcelJS, pdf.js (reads Calico export PDFs). Edge function `qd-push` for web push; pg_cron at 09:15 IST for daily alerts.

## Page map
| Page | Purpose | Who |
|---|---|---|
| Sign in | Email/username + password; first-time own password | All |
| Case list (home) | Everything waiting, open and closed, with search, KPIs and the selected case beside it on laptop | All |
| New case: brand | Pick tvONE, BrightSign or Green Hippo | Lead, presales |
| tvONE case | Details → Ports → Calico PDF / CORIOmaster micro → Review and submit | Lead, presales |
| BrightSign case | Details → Products → CMS → Quote (instant quote) | Lead, presales |
| Green Hippo case | Details → what the servers must drive → submit | Lead, presales |
| Case review | Lead prices or re-quotes; build-up, revisions, customer quote, PDF/Excel/WhatsApp, close, follow-up, history | Lead (presales see their own quote part) |
| Dashboard | Pipeline, quotes issued, win rate, margin, team, activity | Lead, presales (own), BU heads |
| Library | OEM datasheets and brochures to share | All |
| Admin | Commercial settings, prices, margin tracking, missing prices, people, quote terms, partners, end-of-sale stock, backup, app errors | Lead |
| CMS rates | Buy prices for BrightSign BSN, Korbyt, Pickcel licences | Lead |

Navigation: laptop — section bar (Cases, Library, Dashboard, Admin) on every section page; phone — bottom tabs (Cases, Library, Dashboard, +New). Editors have Back to cases.

## Data model (schema `quotedesk`)
- `cases` — one per enquiry: brand, case_no (BR-ZONE-YYYY-NNNN from `case_seq`), project, partner (id or free name, may be blank for direct), partner_state, end customer, bill_from branch, requirement (LED/displays/inputs, `bs_lines`/`bs_req`, `gh_req`, `corio`), status (draft, submitted, returned, quoted, revised, won, lost), follow_up, tender/GeM fields, PO no/date/value, payment_terms/delivery_terms overrides, bs_bundle.
- `quotes` — one per revision: build lines (with sell_each and `fixed` flags), list USD, CF, landing INR, margin %, discount %, quote INR, valid_till, created_at.
- `configurations` — parsed Calico PDFs. `corio_cards`, `gh_items`, `cms_rates`, `brand_defaults`, `bs_hardware` — price and catalogue data (BrightSign prices in `public.pricing`).
- `members` (role lead/presales/finance/viewer, scope), `presales_territories`, `partner_info`, `settings` (GST, validity, terms, branches, warranty, HSN, floors, signature), `audit`, `alerts`, `push_subs`, `resources`, `client_errors`.

## Business rules and formulas
- Unit price = round(cost / (1 − margin%) × (1 − discount%)) to the rupee; cost = USD × CF for hardware, INR as is for Korbyt/Pickcel. Quote total = Σ unit × qty. A line with a fixed price keeps it; margin and discount do not apply to it.
- Net margin after discount = 1 − cost / quote total. Floor 15% per brand (Admin). Below floor: lead must confirm.
- GST 18%: CGST 9% + SGST 9% when partner state = billing branch state, else IGST 18%. Billing branch by brand: BrightSign → Ahmedabad (GJ), tvONE and Green Hippo → Bengaluru (KA), Korbyt → Mumbai (later).
- Validity: every new revision is valid for `valid_days` (15) from its issue date unless the lead sets another date.
- Presales BrightSign quote: instant, at brand default margin/CF; discount needs the lead's approval. tvONE/Green Hippo: presales submit, lead quotes.
- Won needs PO number, date and value. Lost needs a reason category; price/competitor reasons need the competitor.
- Margins, CF and buy prices are returned by the database to the lead only.

## Decisions and why
- Single HTML file, no build step: one person maintains it; deploy = push.
- All data access through database functions: rules (roles, margins) enforced on the server, not in the page.
- Logic is protected; interface is redesigned as a whole when it changes (see the universal build prompt).
- v3.0 "Ledger" design (13 Dec 2026): Schibsted Grotesk / Instrument Sans / IBM Plex Mono, warm paper ground, one cobalt accent — see DESIGN.md.

## Known limitations
- No automated test suite at present (lost in a workspace reset on 10 Dec 2026); checks were run by hand with sample data.
- Date boxes show the device's own date format.
- No loading placeholders on Library, Admin, CMS rates.
- Prices missing: 24 tvONE, 8 Green Hippo, 28 CMS. Pickcel 1-year cloud cost set to ₹14,092 as a stand-in.

## Current status (13 Dec 2026, v3.0.0)
Live and in use by the lead; presales not yet signed in. Cases 0001–0005 are real.

## Progress log
- 10 Dec: pricing tools (target price, fixed line prices, bundled player+storage), per-case terms, lead signature, quote date fixed to issue date.
- 13 Dec: section bar on every section page; one page width; v3 Ledger design; dashboard leads with pipeline; phone fixes.

## Next steps
1. Rebuild the automated test suite (calculations, GST, roles, both layouts).
2. Fix-now items from the 13 Dec audit (see chat).
3. Inputs from the lead: missing prices, BU heads' emails, Mumbai GSTIN for Korbyt, which "billing" scope is wanted.
4. Presales go-live.
