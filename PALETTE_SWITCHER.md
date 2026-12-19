# Palette switcher

I accepted the Can Can/Pigeon Post design and integrated it into `main`, while keeping beige/green available through a header toggle. The approved pastel palette is the default for a first visit. A saved browser preference overrides that default on subsequent visits.

## Implementation decisions

| Function or file | What I changed and why |
| --- | --- |
| `PaletteToggle` / `toggle()` | I added a client-side header control that switches between the two palettes and announces the result. Its pressed state identifies whether the pastel palette is active. The control has a visible name, keyboard focus outline and mobile wrapping. |
| `resolvePalette()` | I accept only `classic` or `pastel`; absent or invalid preferences fall back to pastel. Stored strings are never interpreted as code or arbitrary CSS. |
| `paletteBootstrap` | I apply the allowlisted saved preference in an inline head script before body content appears. It catches blocked storage so the app can render with its default. No provider call or additional package is involved. |
| `paletteServerSnapshot()` / `paletteSnapshot()` | I provide a stable server/hydration default and read the active root attribute on the client. `useSyncExternalStore` updates the button after hydration without setting React state synchronously inside an effect. |
| `setPalette()` | I change the root's `data-palette`, try to persist the small preference value, and notify subscribers. Blocked storage still permits the current-tab change and returns a failure flag for a clear announcement. |
| `subscribePalette()` | I listen for local changes and matching browser storage events, including cleared storage. Other draft keys are ignored. I remove both listeners when the component unmounts. |
| `pastel-theme.css` | I scope every pastel override to the root's pastel attribute, including print/reduced-motion rules. Selecting classic exposes the original beige/green stylesheet and chart fallbacks. |
| Root layout | I add the control, initialise the root attribute and run the startup script in the head. I suppress the expected root-attribute hydration difference from a saved preference; other page content still uses normal hydration checks. |
| `palette-toggle.css` | I style the shared control, decorative swatches, accessible status text and responsive header arrangement. The control is available on landing and report pages. |

The preference uses a separate `tokolens-palette-v1` localStorage key. It is not part of a report snapshot or lead record, so it does not alter estimates or share another visitor's display preference. The favicon and server-generated sharing image use the accepted pastel branding independently of a viewer's local palette.

## Validation

Seven new tests cover allowlisted preferences and the server default, startup restoration, blocked/untrusted storage, persistence without changing drafts, current-tab fallback, cross-tab synchronisation and listener cleanup. The HTTP smoke suite checks the rendered control/default root attribute and that the startup script appears before body content.

The full suite has 72 passing tests; lint and production build passed. I confirmed that the deployed header control switches both palettes and preserves the choice after refresh. Production screenshots in the README show the accepted pastel palette. A fresh deployed Lighthouse run is still needed; earlier Lighthouse exports describe the previous green-theme build.

## Reversibility

For an ordinary colour change, I use the header toggle rather than switching branches. The original green baseline remains in Git at `06f6d0d`, and the original experiment remains on `design/pastel-theme`. Deployment updates after pushing the integrated `main` branch.

The isolated production HTTP smoke suite also passed, including the early startup script, rendered toggle, saved report, sharing image and safe disabled-provider fallbacks.
