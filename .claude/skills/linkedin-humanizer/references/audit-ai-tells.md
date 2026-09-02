# AI Tells — Complete Blacklist

## Contents

- Punctuation (regex)
- Vocabulary blacklist
- Phrase blacklist
- Opening-line tells
- Closing-line tells
- Structural tells
- 2026 dos-and-donts blockers (auto-fail)
- Attention budget
- Regex patterns (for audit implementation)

## Punctuation (regex)

| Pattern | Why | Fix |
|---|---|---|
| `\u2014` (em dash `—`) | Biggest AI tell. GPTZero + OriginalityAI flag instantly | Replace with `.` or `,` |
| `\u2013` (en dash `–`) | Same | Replace with `-` or `to` |
| `--` | Same family | Replace with `.` or `,` |
| `\u201C\u201D` (curly quotes) | Copy-paste artifact | Convert to `"` |

## Vocabulary blacklist

Delete every instance. These are high-probability AI markers:

**Verbs:** leverage, utilize, facilitate, streamline, delve, navigate, unlock, harness, foster, cultivate

**Adverbs:** fundamentally, essentially, ultimately, crucially, notably

**Nouns:** landscape, ecosystem, paradigm, realm, tapestry, journey

**Adjectives:** robust, seamless, holistic, nuanced

**Added 2026-09-02, from github.com/blader/humanizer** (see
`scrub-rules.md`'s "Additional patterns" section for the full review): "serves as" → is,
"boasts" → has (avoiding a plain is/are), plus "nestled" and "stunning" — sales-listing language
with no legitimate register in finance writing, so strict rather than aesthetic here.

## Phrase blacklist

- "It's not just X, it's Y" (inflated parallel construction)
- "In today's fast-paced world"
- "Game-changer"
- "Deep dive"
- "Needle-moving"
- "Move the needle"
- "At the end of the day"
- "When it comes to"
- "In the age of AI"
- "Paradigm shift"
- "[Anything] is the language of [anything]" — formulaic pseudo-profundity, added 2026-09-02
  from github.com/blader/humanizer

## Opening-line tells

- Any sentence starting with "In today's..."
- Rhetorical question hooks ("Have you ever wondered...?") — dead on LinkedIn
- All-caps first line ("THIS CHANGED EVERYTHING.")
- "Most people don't realize..."
- "Here's a hard truth..."

## Closing-line tells

- "What do you think?"
- "Thoughts?"
- "Agree or disagree?"
- "Let me know in the comments!"
- "Tag someone who needs this."

## Structural tells

- Every sentence 15-22 words (uniform rhythm)
- Every paragraph 3 lines
- Perfect parallel structure across a list
- Hedging stacks: "perhaps", "might", "could potentially", "it seems"
- Passive voice >10% of clauses
- Triple-listing everything ("faster, cheaper, better")

## 2026 dos-and-donts blockers (auto-fail)

| Pattern | Why | Fix |
|---|---|---|
| External link in post body | -40 to -60% reach penalty; LinkedIn suppresses off-platform traffic | Move link to first comment, or summarize the insight inline |
| "Comment YES if you agree" / "Drop a 🙌" / manufactured CTA | Algorithm explicitly detects and demotes engagement bait | Ask a specific open question tied to the post's thesis |
| Press-release / corporate-polished tone | Underperforms personal voice 3x; suppresses authenticity signals | Rewrite in first person with a concrete moment |
| Humble-brag opener ("honored to announce…") | Failures outperform humble brags **8.5x** | Lead with what broke or what you learned |
| Significant edits within first hour of posting | Resets the algorithm's initial distribution test | Fix typos only in first 60 min; hold structural edits |
| Posts >3x/week from one author | Diminishing returns; cannibalizes own reach | Cap at 2-3x/week, same time/days |
| Company-page-only distribution | Employee posts get 6-8x more reach than company pages | Publish from personal profile, let company reshare |
| Pure vanity-metric chasing (likes only) | Likes are weakest signal; saves > comments > shares > likes | Design for saves: frameworks, templates, data |
| Announcement openers ("I'm excited to share") | Reads as PR; kills voice | Replace with the concrete moment that prompted the post |

## Attention budget

Average user screen attention is **47 seconds** (down from 150 seconds in 2004). Post dwell-time target: 31-60 seconds.

Flag any draft that demands >60s of continuous reading without a visual break, list, or fragment sentence — it'll lose the skim layer.

## Regex patterns (for audit implementation)

```python
import re

# Verb stems that should match every inflection (-s, -ing, -ed, -es).
# Use a non-capturing inflection suffix so "harnessed", "fostering", "unlocks" all match.
_VERB_STEMS = (
    "leverag", "utiliz", "facilitat", "streamlin", "delv", "navigat",
    "unlock", "harness", "foster", "cultivat",
)
_VERB_GROUP = "|".join(_VERB_STEMS)

AI_PATTERNS = {
    "em_dash": r"\u2014",
    "en_dash": r"\u2013",
    "double_dash": r"--",
    # Verbs match all inflected forms via optional suffix.
    "vocab_verbs": rf"\b(?:{_VERB_GROUP})(?:e|es|ed|ing)?\b",
    # Adverbs / nouns / adjectives don't inflect \u2014 keep literal.
    "vocab_other": r"\b(fundamentally|essentially|ultimately|crucially|notably|landscape|ecosystem|paradigm|realm|tapestry|robust|seamless|holistic|nuanced)\b",
    # Case-insensitive opener match; allow leading whitespace, bullets, or quote marks.
    "opener_filler": r"(?im)^[\s>*\-]*[\"'\u201c]?(In today's|Have you ever|Most people don't realize|Here's a hard truth)",
    # Generic closing-question CTA: matches "What do you think?" / "What are your thoughts?" / "Thoughts?" / "Your take?" etc.
    "closer_filler": r"(?i)(what (do|are) you (think|your? thought)|what(?:'s| is) your (take|thoughts?)|thoughts\?|agree or disagree\?|let me know in the comments|tag someone)",
    "inflated_symbolism": r"(?i)not just \w+, it'?s \w+",
    # Added 2026-09-02 from github.com/blader/humanizer -- see scrub-rules.md's
    # "Additional patterns" section for which of its 35 patterns these cover and why
    # the rest were skipped or left to semantic/human review.
    "vocab_v2_1": r"(?i)\b(serves as|boasts|nestled|stunning)\b",
    "formulaic_profundity": r"(?i)\b\w+ is the language of \w+\b",
    "shallow_ing_tackon": r"(?i),\s*(highlighting|reflecting|underscoring|illustrating|emphasizing)\s+(?:the|a|an|its|his|her|their)\b",
}

# Compile-time sanity: catches inflected and conjugated forms.
assert re.search(AI_PATTERNS["vocab_verbs"], "We harnessed cross-functional synergy.")
assert re.search(AI_PATTERNS["vocab_verbs"], "We fostered alignment.")
assert re.search(AI_PATTERNS["vocab_verbs"], "We unlocked 47% gains.")
assert re.search(AI_PATTERNS["closer_filler"], "What are your thoughts?")
assert re.search(AI_PATTERNS["closer_filler"], "What's your take?")
assert re.search(AI_PATTERNS["vocab_v2_1"], "The fund boasts a low expense ratio.")
assert re.search(AI_PATTERNS["formulaic_profundity"], "Risk is the language of markets.")
assert re.search(AI_PATTERNS["shallow_ing_tackon"], "The fund cut fees, highlighting its focus on cost.")
```
