# Angular migration checkpoints

## Angular18

Official CLI18.2.21 updated Angular core to18.2.14 and TypeScript5.5.4. Used project-local Node20.19.0 for CLI/build/test commands. Completed HTTP-provider TODOs left by migration. Production build passed (668.42kB warning; existing Bootstrap selector warning). All seven focused ChromeHeadless metadata/player tests passed.

## Angular19 (verified 2026-12-01)

Angular19.2.25/CLI19.2.27 on Node22.22.3: production build passed (670.84kB warning, existing Bootstrap selector warnings), all seven focused ChromeHeadless player/service tests passed.

## Angular20 (2026-12-01)

Angular20.3.35/CLI20.3.43, TypeScript5.9.3 and Node22.22.3: production build passed (676.33kB warning); all seven focused ChromeHeadless player/service tests passed. Official module-resolution migration applied.

## Angular21 (2026-12-01)

Angular21.2.26/CLI21.2.31, TypeScript5.9.3, Node22.22.3: production build passed (676.88kB warning); all seven focused ChromeHeadless regressions passed. Official bootstrap/control-flow migrations applied. Full src tree moved into apps/radio/src; next checkpoint validates moved build/test paths and Ionic dependencies.
