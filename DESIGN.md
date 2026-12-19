# DESIGN.md (UI brief, read before building any screen)

Product: free LLM API cost checker for engineers and founders. Audience arrives cold, skeptical, technical.
Voice: plain, exact, no hype. Numbers over adjectives.
Mood: a precise instrument. Calm paper background, ink text, one savings green, one spend amber.
Type: Geist for text, Geist Mono for every number.
Tokens: `app/globals.css` `@theme` (paper, ink, muted, line, save, save-soft, spend).
Motion: explains flow or change only (flow lines, savings bar fill, card lift on hover). 150 to 900 ms, ease-out. Off under reduced motion.
States every screen must handle: empty, loading, AI failed, cap reached, rate limited, validation error, low savings, high savings, not found.
Constraints: Lighthouse mobile P ≥ 85, A ≥ 90, BP ≥ 90; no chart library; WCAG AA contrast.
Full spec: docs/DESIGN.md §9.
