# Accepted palette experiment

I accepted the Can Can/Pigeon Post design on 2026-12-19. It is now integrated into `main` with a persistent header toggle that also offers the original beige/green palette. [PALETTE_SWITCHER.md](PALETTE_SWITCHER.md) explains the current functions, storage behaviour, validation and remaining checks.

| Role | Colour | Working hex |
| --- | --- | --- |
| Main canvas and primary action | Can Can | `#D591A4` |
| Main canvas and secondary action | Pigeon Post | `#AFBDD9` |
| Panel borders and supporting card tint | Blossom | `#DCB4BC` |
| Tertiary chart accent | Mandy's Pink | `#F2C3B2` |
| Supporting border/axis accent | Bermuda Grey | `#6B8BA2` |

I kept light content panels and deeper text colours so the main pastels could occupy the background without losing readability. Dark primary-button text measures 5.87:1 on Can Can and 7.75:1 on Pigeon Post. Muted canvas text measures 4.69:1 and 6.19:1 respectively. These are calculated colour-pair checks, not a full accessibility certification. Working hex values are editable choices for the named palette; I do not claim pixel-perfect sampling from the compressed reference.

The original experiment is preserved on `design/pastel-theme`. Switching to `main` no longer restores a green-only app: both palettes now belong to `main`, and the header control selects between them. Existing Lighthouse exports precede this integration and need a fresh run after deployment.
