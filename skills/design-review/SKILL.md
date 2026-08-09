---
name: design-review
description: Review or audit a design/UI across 6 weighted dimensions with Nielsen's 10 heuristics and a prioritized findings table. Use when the user wants a design critique, quality score, heuristic evaluation, or audit of an existing screen, page, or product before/after build.
---

# Skill: Design Review

Run a structured, scored review.

## Steps
1. Read `workflows/design-review.md` (rubric, scoring guide, Nielsen heuristics, process).
2. Gather context: the screen(s)/flow, target users, platform, constraints.
3. Score the 6 dimensions (Visual Hierarchy 20%, Consistency 20%, Accessibility 20%, Usability 20%, Responsiveness 10%, Performance 10%); compute the weighted overall.
4. Run the accessibility lens with `accessibility/wcag-checklist.md`; use `scripts/contrast.py` for any color-pair doubts.
5. Check against the anti-slop tells in `taste/design-taste.md` (Banned Defaults checklist).
6. **Run the acceptance checklist `references/anti-slop-checklist.md`** — the merged Hallmark/Impeccable gates. Most are gaps the kit's taste doc does not cover (invented metrics/testimonials/logos, re-drawn browser/phone/IDE chrome, mid-render token improvisation, two-line clickable text, double-sticky overlap, italic headers, eyebrow/kicker beside heading, cream-palette default, pulsing-dot/typing-cursor decoration); items marked `extends kit` add a measurable boundary + severity to a kit principle. Checklist findings use the 5-level scale Critical/HIGH/MEDIUM/LOW/NIT; each finding must carry a one-line concrete fix.
7. Apply Nielsen's 10 heuristics; flag violations by number.
8. **Pre-emit self-critique (6 axes, score 1-5, anything <3 triggers a revision pass):** Philosophy (clear why / position) · Hierarchy (primary/secondary/tertiary readable in 2s) · Execution (details in spec — rule weight, accent footprint, wrap, focus rings) · Specificity (looks like *this* brief, not "a page") · Restraint (nothing that isn't earning its place) · Variety (structural distance from previous outputs — colour-swaps don't count).

## Output
- The 6-dimension scored table + overall score.
- A prioritized findings table: # · Severity (Critical → Major → Minor → Enhancement) · Finding · Recommendation. *(kit's 4-level scale, from `workflows/design-review.md`)*
- The anti-slop checklist findings (rule id · severity · file:line · one-line fix) using the **5-level scale** Critical/HIGH/MEDIUM/LOW/NIT — honest-copy and re-drawn-chrome findings are non-negotiable before handoff. *(Two scales coexist intentionally: the 6-dimension table uses the kit's 4-level; the checklist findings use the package's 5-level. Do not merge them.)*
- Concrete, token-referenced fixes.

## Convergence in Review Context

When used within a code review or full-stack review flow (via `code-review-and-quality` or `br-review`), all 5-level findings including LOW and NIT must be resolved before exit — see the convergence contract in `references/review-convergence.md`.
