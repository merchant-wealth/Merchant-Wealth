# Carousel Visual Style

Status: filled: yes, source: established through iteration across multiple decks this session,
written down 2026-08-25 after inconsistent application caused a visibly different-looking
carousel to ship without one. Read this alongside `linkedin-capital-markets-engine`'s
`references/brand.md`, which owns the actual palette lock, this file owns everything built on
top of that lock: shapes, chart treatments, and the slide-type toolkit.

## The one absolute rule

Navy `#03214E`, teal `#38A78E`, paper `#F5F7FA`, plus `--navy-muted: #445A7C` and
`--paper-muted: #B7C1CE` for secondary text on each background. No other colours, ever, per
`brand.md`. Everything below is shape, layout, and motion language built entirely inside that
palette, never an excuse to introduce a new one.

## Default visual language (use unless the user asks for something plainer)

This is the treatment established in the Gen Z redesign and carried into the Kotak Flexicap
deck. Earlier decks this session (flat backgrounds, thin straight rule bars, plain uppercase
eyebrow text, plain bar/line charts) were the old default. They are not wrong, but they are no
longer the default, don't silently drop back to them because a topic feels "serious" or
"data-heavy." If a plainer look is genuinely wanted for a specific deck, that's a fine choice,
just make it deliberately, not by omission.

- **Eyebrow labels as pills**: filled teal, white text, fully rounded (`border-radius: 999px`),
  not flat uppercase text sitting on the background.
- **Rounded dividers**: the thin accent rule bar gets rounded ends, not a sharp rectangle.
- **Background blobs**: one large, low-opacity circle per slide (teal at ~0.15-0.25 opacity on
  navy slides, navy at ~0.05-0.1 opacity on paper slides), tucked into a corner, never behind
  body text. Purely texture, must not reduce legibility or crowd nearby labels, check the
  render for exactly that before shipping (the Gen Z deck's first pass had a blob crowding an
  axis label; shrink and reposition rather than ship it touching text).
- **Chart labels as pills**: axis/category labels (e.g. "FY17", "3 Year") get a filled rounded
  background instead of plain text, matching the eyebrow treatment.
- **Line charts get a gradient area fill** under the line (teal fading to transparent), rounded
  line caps and joins, and dots with a paper-coloured halo ring rather than a flat filled dot.
- **Numbers still carry the most weight**: a large stat can sit inside a soft rounded, low-
  opacity teal "glow chip" behind it for emphasis, this is additive to the megafigure treatment
  already established, not a replacement for it.

## Slide-type toolkit (grows as new decks need new shapes)

Established, reusable slide types, each already implemented at least once this session:

- **hook** — eyebrow pill + huge stat (megafigure) + one-line payoff + source.
- **claim** — eyebrow pill + large punchy claim line, used for closes; take the invert (navy
  background) variant for the final slide when the deck has no separate identity slide.
- **comparechart** — paired bars (teal vs navy) across 2-4 groups, for a metric compared across
  time periods or categories.
- **linechart** — SVG polyline with gradient area fill, for a trend across 3+ points in time.
- **split** — two-column side-by-side figure comparison (e.g. fund vs category, age 22 vs 27),
  with an optional navy "gapbox" callout underneath stating what the difference means.
- **quartilestrip** — a row of colour-coded blocks (one per year), for showing a ranking or
  category position that moves around over time. Built for the Kotak Flexicap deck; reuse it
  any time the content is "here's how this metric's rank/quartile/tier moved year to year."
- **identity** — full slide (logo mark + identity line + risk/education disclaimers), used on
  longer decks with room for a dedicated close. On short (3-slide) decks, fold the identity
  line into a compact `identitynote` footer on the last slide instead, established pattern, not
  a shortcut.

## Process, unchanged

Still applies to every deck regardless of visual treatment: dash-scan the full HTML file before
rendering (`grep` for U+2014/U+2013), render via the Playwright script, and visually inspect
every new or unfamiliar slide type via the Read tool before sending, the post-text checker does
not cover carousel HTML/JS.

## The lapse this file exists to prevent

Between the Gen Z redesign and the Kotak Flexicap decode, several single-post requests (CIBIL,
multiple bank accounts) got a carousel offered rather than built, and when a carousel was
finally requested again, the older flat style would have been the easy default to fall back to
without this written down. Two separate failure modes, worth naming so neither repeats: (1)
defaulting to "offer, don't build" for a standalone post when nothing said not to build one, and
(2) defaulting to the old visual style once a newer one has been established and liked. Neither
is a rule violation exactly, both are inconsistency the user has to notice and flag, which this
file is meant to make unnecessary.
