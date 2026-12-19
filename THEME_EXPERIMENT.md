# Pastel palette experiment

I am evaluating a sunset-inspired palette on `design/pastel-theme`. The baseline is `main` at `06f6d0d`; production remains on that branch until I accept the experiment. The reference is a colour palette, so I kept the existing minimal workflow and page structure.

| Role | Colour | Working hex |
| --- | --- | --- |
| Main canvas, primary action and key report card | Can Can | `#D591A4` |
| Main canvas, secondary action and key report card | Pigeon Post | `#AFBDD9` |
| Content-panel borders and supporting card tint | Blossom | `#DCB4BC` |
| Tertiary chart accent | Mandy's Pink | `#F2C3B2` |
| Supporting border/axis accent | Bermuda Grey | `#6B8BA2` |

I use deeper derived rose and neutral colours for text and focus indicators rather than expecting pastel text on white to be readable. Dark text on the primary pink measures 5.87:1; on the secondary blue, 7.75:1. Muted text uses a deeper plum for the stronger canvas: contrast is 4.69:1 on Can Can and 6.19:1 on Pigeon Post. Link/focus plum is 4.92:1 and 6.50:1 respectively. These are calculated colour-pair checks, not a new full accessibility audit. The hex values are editable working choices for the named palette; I do not claim pixel-perfect sampling from the compressed reference.

## Changes and reasons

- `pastel-theme.css`: I centralised the five palette colours and semantic tokens, then restyled backgrounds, actions, forms, notes and report cards. Its final import in the root layout overrides the base stylesheet. A compatibility alias maps the existing colour token to the deeper rose used for links and text.
- `OptimisedReport`: I replaced hardcoded SVG colours with theme variables and added an outline around pastel chart bars. Values, signs, labels and chart geometry remain the same. Original-colour fallbacks remain available when the theme stylesheet is absent.
- Open Graph `Image()`: I changed the preview background to a Can Can/Pigeon Post gradient and kept dark estimate text. Its data loading and summary calculations are unchanged.
- Favicon generator: I changed only the foreground/background RGB choices and regenerated the same T icon.

No provider selection, cost formula, validation, storage, rate limit, email configuration or database schema changed for this experiment. No new package or external asset is required. Backgrounds are static, and button transitions respect reduced-motion preferences.

## Review and rollback

I will inspect the landing page, manual/review forms, report cards, chart, focus indicators and share image before choosing the palette. The existing deployed Lighthouse results belong to the green theme; I do not transfer those scores to this experiment.

To review locally, use `npm run dev` from this branch. To keep the experiment separate on GitHub, push `design/pastel-theme` and review its Vercel preview rather than merging it into `main` immediately.

To return to the green theme without deleting the experiment, stop the local dev server, run `git switch main`, then restart it. Production is already on `main`. If I accept the palette, I will merge the design branch and rerun the deployed visual/accessibility checks.

Validation: lint, production build and the isolated production HTTP smoke suite passed, including report rendering, PNG preview generation and the favicon response. No external AI or email call was used for these checks. Browser visual approval and a new deployed Lighthouse run remain pending.

## Canvas refinement - 2026-12-19

I made Can Can and Pigeon Post the visible full-page background, using static CSS gradients inspired by the reference sky. Content panels remain light for reading. Blossom outlines panels, Mandy's Pink is a smaller chart accent, and Bermuda Grey supports borders and axes. I darkened muted text, links and focus indicators to preserve contrast on the stronger pink/blue canvas. I applied the same two-colour background to the share image. No workflow, calculation or service configuration changed. Visual acceptance and fresh Lighthouse results remain pending.

Canvas refinement validation: lint, the production build and isolated HTTP smoke checks passed on 2026-12-19, including the updated Open Graph PNG. A new visual review and deployed Lighthouse audit are still pending.
