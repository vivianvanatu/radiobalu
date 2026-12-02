# Web accessibility checks

2026-12-02, local Chromium: 25 browser journeys passed, including five accessibility checks. Axe WCAG 2 A/AA, 2.1 AA and 2.2 AA scans passed on 13 public routes at 320, 768 and 1440 pixels and four authenticated administration screens. No horizontal overflow was detected at those widths. Keyboard skip-link focus and reduced-motion scrolling passed.

Fixed the header link accessible name so it includes its visible station name and tagline. The original logo and brand colors remain in use. Bootstrap global styles and icons were removed from the migrated app; legacy packages remain for regression tests.

These automated results are not WCAG conformance certification. Manual screen-reader, complete keyboard traversal, contrast in all interactive states and human usability checks remain open. T087 remains unchecked until that evidence is recorded. Hosted-preview tests were skipped because no authorized preview URL was provided.
