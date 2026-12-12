# Quote Desk — DESIGN.md (v3 "Ledger", 13 Dec 2026)

Direction: a well-kept ledger on a crisp Swiss desk. Calm, precise, quick to scan. Adjectives: precise, calm, confident. Resembles: Linear's restraint with Stripe's number typography. Why: a daily work tool for prices and margins, read on phones in the field and laptops at the desk.

## Colour (CSS variables, light / dark)
| Role | Variable | Light | Dark |
|---|---|---|---|
| Background | --bg | #F4F3EF | #0F1012 |
| Surface (sheet) | --panel | #FFFFFF | #17191D |
| Inset surface | --panel2 | #F7F6F2 | #1D2025 |
| Border | --line | #E4E1D9 | #2B2F36 |
| Primary text | --fg | #14161A | #ECEBE6 |
| Secondary text | --mute | #5C5A55 | #A3A29C |
| Accent (only: primary action, active nav, focus, key figure) | --accent | #1846C7 | #7EA2FF |
| Success | --ok | #1D7446 | #4FC983 |
| Warning | --warn | #8A6100 | #E8B84A |
| Danger | --bad | #A8201A | #FF7A70 |
| tvONE brand | --tv | #B04E00 | #F29A45 |

## Typography
- Headings: Schibsted Grotesk 700/800 (`--disp`) — strong, compact grotesk for titles.
- Interface text: Instrument Sans 400/500/600 (`--body`) — clear at small sizes, not a default.
- Numbers and codes: IBM Plex Mono 500/600 (`--mono`) — every price, quantity, case number; tabular.
- Scale: 12 caption · 14 small · 15 body (phone and laptop) · 20 section · 26 page title · 44 headline figure. Line height 1.5 text, 1.05–1.15 headings.

## Space, shape, depth
- Spacing: 4, 8, 12, 16, 24, 32, 48, 64.
- Radius: sheets 16px, fields and buttons 10px, inner panels 12px; status chips fully round.
- Depth: 1px hairline borders (`--e1: 0 0 0 1px var(--line)`); one floating shadow only for the phone tab bar and dialogs. No glows, no gradients.

## Components
Section bar (navpills), bottom tabs (phone), sheet (.card), case card with stat strip, KPI tile, illustrated page head (.phead), notice card, segmented control (.seg/.filters), group label (.ghead, mono 11px), quote panel (fields two per row, live build-up, total, margin dial, target price, item rows with fixed price), status chip, toast.

## Icons and illustrations
One stroke icon set (in-file `icon()`), 18–20px, 2px stroke, text labels in navigation. Illustrations (WebP, in-file `ART`) only on page heads, empty states and notices.

## Motion
120ms hover/press, 200ms small transitions, 320ms panels and page changes; ease-out `cubic-bezier(.2,.8,.2,1)`. Cards lift 1px on hover, buttons press 1px, totals count up once. All off under reduced motion.

## Layout
Phone first at 375px; laptop is its own layout (list + case side by side on the home screen, 1040px page width elsewhere). No sideways page scroll; wide tables scroll in their own box with an edge fade.

## Element reference (from the lead, 13 Dec 2026: "v1_laptop_04_quote_with_warning")
Scope: elements only (not colours or page layout). Rules extracted:
- Segmented filter tabs with counts ("All 5 · Draft 1 · Sent 2 …"), square-cornered group, active tab marked by a dark underline, not a filled pill.
- Status chips: small outline or tinted chip with a line icon and word (Draft pencil, Sent paper-plane, Won tick, Lost cross); colour only on Won (green) and Lost (red).
- List rows: name bold left, amount mono right on the same baseline; second line chip + mono reference left, date right; selected row = tinted background + 4px accent bar on the left edge; row actions appear on the right.
- Product table: header row on an inset band; product name semibold with one-line description under it; unit price and line total mono, right-aligned; quantity as a − [n] + stepper; discount as a small boxed % field; delete as an icon button at the row end.
- Inline warning under the offending cell ("Above 15%: needs approval", warning colour + triangle icon), plus one summary banner at the foot ("Approval needed … You can still save").
- Totals block right-aligned: Subtotal and GST rows muted, a rule, then Grand total bold and largest, mono.
- Buttons: primary filled with a keyboard hint chip (N, A); secondary outlined with icon (Duplicate); state button showing the result ("✓ Saved").
- Header of a record: mono reference as title, "Saved 9 Dec 2026" under it, actions top right.
