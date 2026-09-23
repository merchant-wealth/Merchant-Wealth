# Carousel Visual Style

Status: filled: yes, source: established through iteration across multiple decks this session,
corrected 2026-08-25 after a rounded/pill/blob treatment shipped as the new default and was
immediately rejected as "too animated, looks like children's posts." Read this alongside
`linkedin-capital-markets-engine`'s `references/brand.md`, which owns the actual palette lock,
this file owns everything built on top of that lock: shapes, chart treatments, and the
slide-type toolkit.

## The one absolute rule

Navy `#03214E`, teal `#38A78E`, paper `#F5F7FA`, plus `--navy-muted: #445A7C` and
`--paper-muted: #B7C1CE` for secondary text on each background. No other colours, ever, per
`brand.md`. Everything below is shape and layout built entirely inside that palette.

## Default visual language: clean, flat, confident. Not rounded, not decorative.

This is a SEBI-regulated financial distributor's brand. The bar is credibility, not "appealing"
in the consumer-app sense, a carousel that reads as playful reads as less trustworthy for this
audience, not more engaging. A "make it more visually appealing" request should sharpen
typography, hierarchy, and data presentation, not add roundedness or ornament.

- **Eyebrow labels are plain uppercase text**, teal on paper / teal on navy, letter-spaced. Not
  a filled pill, not a badge. A pill badge is exactly the element that read as "children's post"
  and it's off the table as a default.
- **Dividers are thin, flat rectangles**, not rounded bars. A small flat teal rule under the
  eyebrow is the established accent, nothing more.
- **No background decoration.** No blobs, no circles, no shapes behind the content. Flat paper
  or flat navy background, full stop. This was tried (large low-opacity corner circles) and
  rejected, don't reintroduce it under a different name (gradients, watermarks, texture).
- **Chart axis/category labels are plain text**, not pill-shaped badges.
- **Bars and blocks have sharp corners.** This includes the quartile-strip blocks below, flat
  rectangles, not rounded cards.
- **One exception, kept because it's a real data-visualization convention, not decoration**: a
  line chart's area fill (a soft teal-to-transparent gradient under the trend line) is standard
  in financial data visualization and stays. The line itself, dots, and labels around it should
  still be plain (solid dot or a simple ring, not a bordered "sticker" treatment).
- **The megafigure treatment stays as originally built**: a huge number in teal, no glow, no
  chip behind it, just scale and colour doing the work.

If a specific brief explicitly asks for something more playful (a specific audience, a specific
one-off request), that's a deliberate choice to make and say out loud, not something to slide
into as the default because it looked good on the first slide of one deck.

## Slide-type toolkit (grows as new decks need new shapes)

Established, reusable slide types:

- **hook** — eyebrow text + huge stat (megafigure) + one-line payoff + source.
- **claim** — eyebrow text + large punchy claim line, used for closes; the invert (navy
  background) variant suits the final slide when the deck has no separate identity slide.
- **comparechart** — paired bars (teal vs navy) across 2-4 groups, for a metric compared across
  time periods or categories.
- **linechart** — SVG polyline with a gradient area fill (the one kept decorative element,
  see above), for a trend across 3+ points in time.
- **split** — two-column side-by-side figure comparison (e.g. fund vs category, age 22 vs 27),
  with an optional navy callout box underneath stating what the difference means, flat corners.
- **quartilestrip** — a row of colour-coded flat blocks (one per year), for showing a ranking or
  category position that moves around over time. Built for the Kotak Flexicap deck; reuse it
  any time the content is "here's how this metric's rank/quartile/tier moved year to year."
- **identity** — full slide (logo mark + identity line + risk/education disclaimers), used on
  longer decks with room for a dedicated close. On short (3-slide) decks, fold the identity
  line into a compact `identitynote` footer on the last slide instead.

## Process, unchanged

Still applies to every deck regardless of visual treatment: dash-scan the full HTML file before
rendering (`grep` for U+2014/U+2013), render via the Playwright script, and visually inspect
every new or unfamiliar slide type via the Read tool before sending, the post-text checker does
not cover carousel HTML/JS.

## Two lapses this file exists to prevent

1. **Defaulting to "offer, don't build."** `linkedin-post-writer`'s own SKILL.md already says
   the carousel companion is "default on." A run of single-post requests drifted into offering
   one instead of building it, with no real reason. Build it unless the user explicitly asks
   for text-only or the post genuinely doesn't suit a deck.
2. **Defaulting to whatever the last deck looked like, without checking it was actually
   wanted.** The rounded/pill/blob treatment above got written down as "the new default" after
   one positive-sounding delivery and one ambiguous follow-up request ("make it more visually
   appealing for Gen Z"), and shipped on a second deck before getting real feedback. It wasn't
   wanted. Flat and clean, as described above, is the actual default until told otherwise.
