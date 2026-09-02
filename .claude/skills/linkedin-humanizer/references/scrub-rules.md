# Scrub Rules — V2 Tiered (Regex + Replacements)

V2 (2026-04-27): rules split into **forensic / strict / aesthetic** tiers. See SKILL.md for tier philosophy.

## Contents

- TIER: FORENSIC (always on)
- TIER: STRICT (default on)
- TIER: AESTHETIC (opt-in only)
- Pass 2 - Burstiness enforcement (all tiers)
- Cliché opener / closer detection (strict tier)
- Preserve these (user voice, don't scrub)
- Comment-reply scrub (when replying to commenters on your own post)
- Announcement-opener scrub (strict tier)

---

## TIER: FORENSIC (always on)

Real model leakage. No human writer ever produces these. Every detector agrees. No defense exists.

### AI tool markers (delete entirely + flag)

```python
FORENSIC_MARKERS = [
    r"\boaicite\b",                          # ChatGPT internal citation token
    r"\bcontentReference\b",                 # ChatGPT artifact
    r"\bturn\d+search\d+\b",                 # OpenAI tool call leakage (turn0search0 etc)
    r"\battached_file\b",                    # Claude/GPT file ref
    r"\bgrok_card\b",                        # Grok artifact
    r"\boai_citation\b",                     # OpenAI citation marker
    r"\bcontentReference\[\^\d+\]",          # numbered citation refs
]
```

### Knowledge-cutoff disclaimers (delete sentence)

```python
CUTOFF_DISCLAIMERS = [
    r"As of my (last update|knowledge cutoff|training cutoff)[^.]*\.",
    r"As of (January|June|October|November) 202\d[^.]*\.",
    r"Based on (information|data) (available|up to) [^.]*\.",
    r"My (knowledge|training data) (cuts off|extends to) [^.]*\.",
    r"I cannot provide (real-time|current|up-to-date) [^.]*\.",
]
```

### Phrasal templates (flag for user fill, do NOT auto-fill)

```python
PHRASAL_TEMPLATES = [
    r"\[Your Name\]",
    r"\[Your Company\]",
    r"\[Describe [^]]+\]",
    r"\[Insert [^]]+\]",
    r"202\d-XX-XX",                          # date placeholder
    r"\[NAME\]|\[DATE\]|\[TOPIC\]",
    r"Mad[\- ]Libs",                         # any literal mention
]
```

### Em dash OVERUSE (3+ in <300 word post)

```python
def detect_em_dash_overuse(text: str) -> bool:
    """Flag if 3+ em dashes in posts under 300 words.
    Single use is aesthetic-tier. Three+ is forensic."""
    word_count = len(text.split())
    em_count = text.count("—")
    if word_count < 300 and em_count >= 3:
        return True
    return False
```

### Outline-formula closers (flag)

```python
OUTLINE_CLOSERS = [
    r"Despite (its|the) [^,]+, faces (challenges|obstacles)[^.]*\.",
    r"Looking ahead, [^.]+ (will|must|should)[^.]*\.",
    r"In conclusion, [^.]+\.",
    r"To summarize,[^.]+\.",
    r"In summary,[^.]+\.",
]
```

---

## TIER: STRICT (default on)

Corporate-speak. Bad LinkedIn style regardless of who wrote it. Easy to defend the ban.

### Punctuation

```python
STRICT_PUNCT = [
    (r"“|”", '"'),                # curly quotes → straight
    (r"‘|’", "'"),                # curly apostrophes → straight (preserve apostrophe-in-contractions: don't / it's / you're)
    (r"--", ". "),                           # double dash → period
    (r"\s*—\s*", ". "),                      # em dash → period. LinkedIn override: this bundle bans em dashes outright
                                             #   (root SKILL.md §Voice rules, post-writer "No em dashes. Ever."), so a
                                             #   single em dash is scrubbed at STRICT, not left to opt-in aesthetic tier.
                                             #   The aesthetic Dickinson/McCarthy defense does not apply to LinkedIn output.
    (r"\s*–\s*", ", "),                      # en dash → comma (same rationale; number ranges stay literal e.g. 7-9)
]
```

### Vocabulary (strip and replace)

```python
STRICT_VOCAB_REPLACE = {
    # corporate verbs (no human-writer defense)
    "leverage": "use",
    "leveraging": "using",
    "leveraged": "used",
    "utilize": "use",
    "utilizing": "using",
    "utilized": "used",
    "facilitate": "help",
    "facilitating": "helping",
    "streamline": "simplify",
    "streamlining": "simplifying",
    "delve": "look",
    "delving": "looking",
    "navigate": "handle",
    "navigating": "handling",
    "unlock": "find",
    "unlocking": "finding",
    "unlocked": "found",
    "harness": "use",
    "harnessing": "using",
    "harnessed": "used",
    "foster": "build",                       # strict per root SKILL.md rule 5
    "fostering": "building",
    "fostered": "built",
    # corporate nouns
    "landscape": "field",
    "ecosystem": "space",
    "paradigm": "approach",
    "realm": "area",
    # corporate adjectives
    "seamless": "smooth",
    "holistic": "full",
    "nuanced": "specific",
}

STRICT_VOCAB_DELETE = {
    # filler adverbs — delete whole word + surrounding comma
    "fundamentally", "essentially", "ultimately", "crucially", "notably",
    "arguably", "certainly", "definitely", "undoubtedly",
}
```

### Negative parallelism (full coverage per 2026-04-27 ban)

```python
NEG_PARALLEL_PATTERNS = [
    # All forms must be rewritten as paired declaratives
    r"It's not just (\w+(?:\s+\w+){0,5}), it's (\w+(?:\s+\w+){0,5})",
    r"(\w+(?:\s+\w+){0,3}) isn't (\w+(?:\s+\w+){0,5}), it's (\w+(?:\s+\w+){0,5})",
    r"Not (\w+(?:\s+\w+){0,5}), but (\w+(?:\s+\w+){0,5})",
    r"It's not about (\w+(?:\s+\w+){0,5}), it's about (\w+(?:\s+\w+){0,5})",
    r"The question isn't (\w+(?:\s+\w+){0,5}), it's (\w+(?:\s+\w+){0,5})",
    r"This isn't (\w+(?:\s+\w+){0,5})\. This is (\w+(?:\s+\w+){0,5})",
    r"The real (\w+) isn't (\w+(?:\s+\w+){0,5}), it's (\w+(?:\s+\w+){0,5})",
]

# Replacement strategy: rewrite as paired declaratives, NOT as auto-substitution.
# Example:
#   "the bet isn't unit economics, it's owning distribution"
#   → "nobody's playing for unit economics. they're playing to own distribution."
# Always flag for user review since meaning preservation needs human judgment.
```

### Phrase-level cleanup

```python
STRICT_PHRASES = [
    (r"\bIn today's fast-paced world[,.]?\s*", ""),
    (r"\bin the age of AI[,.]?\s*", ""),
    (r"\bat the end of the day[,.]?\s*", ""),
    (r"\bgame-changer\b", "unusual"),
    (r"\bdeep dive\b", "look"),
    (r"\bneedle-moving\b", "real"),
    (r"\bmove the needle\b", "change the numbers"),
    (r"\bparadigm shift\b", "real shift"),
    (r"\bpivotal moment\b", "the moment"),
    (r"\btestament to\b", "shows"),
    (r"\btapestry of\b", "set of"),
]
```

---

## TIER: AESTHETIC (opt-in only)

Patterns AI uses but humans use legitimately. Apply only when audience demands it. Will flatten literary writing.

### Aesthetic vocabulary (defendable normal English)

```python
AESTHETIC_VOCAB_REPLACE = {
    # The defense: every epidemiologist, scientist, novelist uses these.
    "robust": "solid",                       # Used in epidemiology since 1950s
    "cultivate": "grow",
    "vibrant": "alive",                      # Toni Morrison Nobel lecture
    "intricate": "complex",
    "intricacies": "details",
    "garner": "get",
    "showcase": "show",
    "underscore": "show",
    "highlight": "show",                     # only when used as filler verb, not noun
    "bolster": "back",
    "bolstered": "backed",
    "meticulous": "careful",
    "valuable": "useful",
}
```

### Em dashes (single use)

```python
# NOTE: for this LinkedIn bundle, em/en dashes already scrub at the STRICT tier
# (see STRICT_PUNCT above) because the bundle bans them outright. This aesthetic
# block is the general-purpose fallback for runtimes that disable strict punctuation;
# on LinkedIn it is a redundant safety net — Dickinson and McCarthy defense ignored.
AESTHETIC_PUNCT_STRIP = [
    (r"—", ". "),                       # all em dashes → periods
    (r"–", "-"),                        # all en dashes → hyphens
]
```

### Rule of three

```python
def detect_rule_of_three(text: str) -> list:
    """Find triplet adjectives or triplet clauses.
    Defense: Lincoln, Caesar, Churchill all used this. Aesthetic-tier only."""
    patterns = [
        r"(\w+), (\w+), and (\w+)",           # adjective triplets
        r"(\w+ \w+), (\w+ \w+), and (\w+ \w+)",  # short-phrase triplets
    ]
    return [m for p in patterns for m in re.finditer(p, text)]
```

### Passive voice

```python
# Defense: scientific writing, news leads, legal writing all require passive.
# Watson & Crick 1953 paper opens passive: "It has not escaped our notice..."
# Joan Didion: "The center was not holding."
PASSIVE_TARGETS = [
    r"was (\w+ed) by",
    r"is being (\w+ed)",
    r"has been (\w+ed)",
    r"will be (\w+ed)",
]
```

---

## Additional patterns from github.com/blader/humanizer (added 2026-09-02)

On request, cross-checked blader/humanizer's 35-pattern list (also built on Wikipedia's "Signs
of AI writing," same root source this file already cites) against everything above. Roughly
two-thirds of it duplicates or is exceeded by what V2 already does — this file already covers
forensic-tier model leakage (oaicite tokens, cutoff disclaimers) that blader's list doesn't
mention at all, and already tiers em dashes / rule-of-three / passive voice with real defenses
rather than flat-banning them. What follows is only the genuinely new material, sorted into
where it actually belongs, with the false-positive-prone patterns flagged rather than silently
added — same standard as every other external source folded into this account's skills.

### New STRICT additions

```python
STRICT_VOCAB_REPLACE_V2_1 = {
    # "avoiding is/are" — blader pattern 8
    "serves as": "is",
    "boasts": "has",
    # sales language with no legitimate use in finance writing — unlike "vibrant"
    # (Toni Morrison) or "robust" (epidemiology), "nestled" and "stunning" have no
    # register where this account would need them, so strict rather than aesthetic
    "nestled": "located",
    "stunning": "significant",
}

# blader pattern 32: formulaic-profundity template ("X is the language of Y")
STRICT_PHRASES_V2_1 = [
    (r"(?i)\b\w+ is the language of \w+\b", "[rewrite as a direct claim]"),
]

# blader pattern 3: shallow -ing tack-on that fakes depth without adding it
# ("The fund cut fees, highlighting its focus on cost." -> say what the focus
# actually produced, or cut the clause)
SHALLOW_ING_TACKON = r"(?i),\s*(highlighting|reflecting|underscoring|illustrating|emphasizing)\s+(?:the|a|an|its|his|her|their)\b"
```

### New AESTHETIC addition

```python
# blader pattern 26: hyphenated compound-modifier overuse.
# Flagged aesthetic, not strict, and likely not worth enabling for this account at all --
# financial English runs on legitimate compound modifiers ("risk-adjusted", "money-market-heavy",
# "short-term", "debt-heavy") at a much higher base rate than general business writing, so this
# rule will false-positive constantly on ordinary, correct copy. Leave off unless a specific
# draft is visibly hyphen-happy in a way that isn't domain vocabulary.
HYPHEN_PAIR_OVERUSE = r"(?:\w+-\w+){3,}"  # 3+ hyphenated pairs in one sentence
```

### Semantic checks (no clean regex — judge on read-through)

blader's list, and this file's own conventions (see the negative-parallelism block above),
already accept that some patterns need human judgment rather than a pattern match. Three from
blader's list belong here:

- **Name-dropping without context** (blader #2) — a credential, publication, or follower count
  cited to signal importance rather than because it does argumentative work. Ask: does removing
  this number change whether the claim is believable? If not, cut it.
- **Repeated-opener / synonym cycling** (blader #11) — renaming the same subject three different
  ways in one post ("the scheme... the vehicle... the instrument...") instead of just reusing
  its name. Distinct from the burstiness check below, which looks at sentence *length*, not
  subject naming.
- **Answering unraised objections / rejecting fake alternatives** (blader #34, #35) — a post that
  argues against a strawman nobody would actually hold ("some might think mutual funds are a
  scam, but..."). Cut the strawman, state the real claim directly.

### Explicitly not adding

- **False X-to-Y range claims** (blader #12) — flags "from A to B" constructions that imply a
  progression between unrelated things. Not usable as a regex here: "from 12.5% to 20%" and
  "from Section 112A to Section 198" are exactly this account's own legitimate content, not an
  AI tell. This one needs full semantic judgment on whether the two ends are actually connected,
  which is already what the verification gate in `linkedin-capital-markets-engine` checks for
  (the coherence check) — treat it as covered there, not duplicated here.
- **Overly agreeable tone praising before answering** (blader #22) — already covered, more
  specifically, by the "Comment-reply scrub" section below (forbidden replies: "Great point!",
  "Thanks!", "100%"). Same failure mode, already named for this account's actual use case.
- **Too many stacked qualifiers** (blader #24) — already listed under audit mode's Structural
  tells in `references/audit-ai-tells.md` ("Hedging stacks: perhaps, might, could potentially,
  it seems"). Not previously mirrored into this rewrite-mode file; the fix is cross-referencing,
  not adding a second version of the same rule.
- **Forced punchlines** (blader #31) — not a new pattern so much as a guardrail on Pass 2 below,
  which deliberately asks for fragments to build burstiness. Read as: add fragments for texture,
  don't turn every sentence into one. Noted inline on Pass 2 rather than as a standalone rule.

---

## Pass 2 — Burstiness enforcement (all tiers)

```python
def enforce_burstiness(text: str) -> str:
    """Break uniform 15-22 word sentences. Add fragments."""
    sentences = split_sentences(text)
    lengths = [len(s.split()) for s in sentences]
    avg = sum(lengths) / len(lengths)
    variance = sum((l - avg) ** 2 for l in lengths) / len(lengths)

    if variance < 25 and avg > 12:
        for i in range(2, len(sentences), 3):
            sentences[i] = shorten(sentences[i])

    return " ".join(sentences)
```

**Guardrail (from github.com/blader/humanizer #31, "forced punchlines"):** this pass adds
fragments for texture, it does not turn every sentence into one. A fragment every 150-200 words
reads as a human's deliberate emphasis; a fragment after every sentence reads as its own
tell, arguably a worse one than the uniform-length problem this pass exists to fix.

## Cliché opener / closer detection (strict tier)

```python
OPENER_TELLS = [
    r"^In today's ",
    r"^Have you ever ",
    r"^Most people don't realize ",
    r"^Here's a hard truth",
    r"^Let me tell you about ",
]

CLOSER_TELLS = [
    r"What do you think\?",
    r"Thoughts\?",
    r"Agree or disagree\?",
    r"Let me know in the comments",
    r"Tag someone who needs this",
    r"Smash the like button",
]
```

## Preserve these (user voice, don't scrub)

- Lowercase sentence starts (Serge's signature)
- `..` as soft pause (not em dash)
- Sentence fragments used intentionally ("Worth it.", "Every time.")
- Contractions (don't, it's, you're)
- Specific numbers and named entities (add MORE, never remove)
- First-person sensory details

## Comment-reply scrub (when replying to commenters on your own post)

**Forbidden author replies** (signal low quality, downrank the thread):

- "Great point!"
- "Thanks!"
- "100%"
- "Well said."
- "🙌"
- "So true."

**Required:** every author reply must contain at least one of:
- A new concrete detail not in the original post
- A specific name (person, company, tool)
- A follow-up question that invites thread depth

## Announcement-opener scrub (strict tier)

Replace these patterns with the concrete moment that prompted the post:

- "I'm excited to announce" → describe what actually happened, in order
- "I'm thrilled to share" → just share it, no preamble
- "Honored to be mentioned" → what did you do to earn the mention?
- "Delighted to be featured" → lead with the insight, not the feature
