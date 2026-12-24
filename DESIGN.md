# Quote Desk — DESIGN.md (v3 "Ledger", as built in v3.3.0, 13 Dec 2026)

Direction: a well-kept ledger on a Swiss desk. Calm, precise and quick to scan. A daily tool for prices and margins, used on phones in the field and on laptops at the desk. Elements as they are now are approved by the lead; no new references needed.

## Colour (v3 layer, CSS variables; light / dark)
| Role | Variable | Light | Dark |
|---|---|---|---|
| Background | --bg | #F4F3EF | #0F1012 |
| Sheet | --panel | #FFFFFF | #17191D |
| Inset | --panel2 | #F7F6F2 | #1D2025 |
| Border | --line | #E4E1D9 | #2B2F36 |
| Text | --fg | #14161A | #ECEBE6 |
| Secondary text | --mute | #5C5A55 | #A3A29C |
| Accent (primary action, active nav, focus, key figure only) | --accent | #1846C7 | #7EA2FF |
| Success | --ok | #1D7446 | #4FC983 |
| Warning | --warn | #8A6100 | #E8B84A |
| Danger | --bad | #A8201A | #FF7A70 |
| tvONE / BrightSign / Green Hippo marks | --tv / --bs / --gh | #B04E00 / set in early layer | |

Values outside the tokens today (to tidy): WhatsApp button #157A40, #0B1330 shadows, white in several rules, blue-tinted v2.9 shadows, theme-color meta still v2.9 blue, PDFs use the old amber.

## Typography
- Headings: Schibsted Grotesk 700/800 (`--disp`).
- Interface: Instrument Sans 400/500/600 (`--body`).
- Numbers, codes, case numbers: IBM Plex Mono 500/600 (`--mono`), tabular.
- Scale: 12 caption · 14 small · 15 body · 20 section · 26 page title · 44 headline figure. Line height 1.5 text, 1.05–1.15 headings. (Off-scale sizes 11.5/12.5/13.5 remain in older rules.)

## Space, shape, depth
- Spacing scale 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 (no spacing tokens yet; values typed per rule).
- Radius: sheets 16 (`--r-sheet`), fields and buttons 10 (`--r-field`), inner panels 12, chips round. (14/18/22/24 remain in older rules.)
- Depth: hairline `--e1`; `--e2` floating shadow only for the phone tab bar and dialogs. No glows, gradients or glass.

## Motion
120 ms hover/press, 200 ms small changes, 320 ms panels; ease `cubic-bezier(.2,.8,.2,1)` (`--ease`). Cards lift 1px, buttons press 1px, totals count up once. Reduced motion turns all of it off. (Older flip/rotate and an endless float animation still exist and break this rule.)

## CSS structure as it is
Four token layers stack in one `<style>`: v1 (orange, unused Plex Sans), v2.4, v2.9 (blue), v3 Ledger (last, wins). Several components are redefined in more than one layer (`.btn` ×5, `.sticky` ×6, `.bchip` ×5, `.toast` ×3, `.wrap` padding ×5). New work goes in the v3 layer only.

## Page types
1. **List with side pane** — Cases: grouped list + KPIs; on laptop ≥900px the selected case opens on the right.
2. **Step editor** — tvONE, BrightSign, Green Hippo cases: numbered sections, sticky action bar, autosave for drafts.
3. **Review / detail** — case review: header, build-up, quote panel, revisions, extra lines, terms, close, history.
4. **Dashboard** — KPI tiles, chart, attention list, feed, team.
5. **Settings** — Admin and CMS rates: grouped sheets (`.agrp`), three-column on laptop.
6. **Sheet (pop-up)** — guide, my details, partner edit/merge, close case; focus trapped, Escape closes.

## Components
Section bar (`.navpills`), phone bottom tabs, page head with illustration (`.phead`), sheet (`.card`), case row (`.case` + stat strip `.cstats`), KPI tile (`.kpi`), notice (`.notice`, `.calm`), segmented control (`.seg` / `.filters` / `.yn`), group label (`.ghead`, mono 11px), button (`.btn` primary, `.sec`, `.ghost`, `.sm`), status and brand chips (`.chip`, `.bchip`), quote panel (fields two per row, live build-up, total `.qtotal`, margin dial `.dial`, target price, item rows with fixed price), extra-lines table, terms card, discount request card, toast.

## Icons and illustrations
One stroke icon set (`icon()`), 18–20px, 2px stroke; text labels in navigation. WebP illustrations (`ART`) only on page heads, empty states and notices.

## Layout
Phone first at 375px; laptop is its own layout (list + case side by side; 1040px page width elsewhere). No sideways page scroll; wide tables scroll in their own box with an edge fade.

## Element reference (lead, 13 Dec 2026, "v1_laptop_04_quote_with_warning") — elements only
- Filter tabs with counts; active tab underlined, not a filled pill. *(Today: filled pills.)*
- Status chips with a line icon; colour only on Won (green) and Lost (red). *(Today: Lost is grey.)*
- List rows: name left, amount mono right; second line chip + reference left, date right; selected row tinted with a 4px accent bar.
- Product table: header on an inset band; name semibold with description under; unit price and total mono right-aligned; − n + stepper; boxed % field; delete icon at row end.
- Inline warning under the offending cell, plus one summary banner at the foot.
- Totals right-aligned: Subtotal and GST muted, rule, Grand total bold and largest, mono.
- Buttons: primary filled; secondary outlined with icon; button shows its result ("Saved").
- Record header: mono reference as title, issue date under it, actions top right.

## Wording rules
One term per thing (see PROJECT.md glossary). Buttons are verb + object. Money in rupees with Indian digit grouping (lakh, crore); dates as 13 Dec 2026. Today mixed: "Net margin" / "Margin after discount" / "After disc."; "Customer quote" / "Your quote" / "Ready to send" — to be unified.
