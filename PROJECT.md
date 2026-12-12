# Quote Desk — PROJECT.md

## Ultimate aim
When a partner sends a site requirement for tvONE, BrightSign or Green Hippo, Cavitak presales want to turn it into a correct, GST-ready quote they can send on WhatsApp the same hour, so that Cavitak quotes faster than competitors while the product lead keeps control of price and margin.

Success criteria (checkable):
1. A BrightSign quote goes from New case to WhatsApp in under 5 minutes on a phone, with no help from the lead.
2. A tvONE or Green Hippo case submitted by presales is quoted by the lead within one working day; the app shows how long each case waits.
3. Every quote PDF and Excel has the right billing branch, GSTIN, GST split (CGST+SGST or IGST), HSN, warranty, validity and terms, with no manual editing.
4. Margins, CF and buy prices are visible to the product lead only; no quote goes below the margin floor without the lead's say-so.
5. Every won case carries its PO number, date and value, so won business can be reported by brand, region and presales.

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
