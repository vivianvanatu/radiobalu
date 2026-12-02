# Radio Balu

Web-first modernization of the existing Angular station, preserving its badge and charcoal/cream/red branding. Android and iOS are deferred, in that order.

## Toolchain and commands

Use Node22.22.3 (`.nvmrc`). Run `npm ci`, then `npm run build`. Sources are in `apps/radio/src`; shared modules are under `libs`; trusted services are in `apps/backend`. Browser output remains `dist/radiobalu/browser` for the working Pages release until Firebase cutover.

- `npm run test:angular`: preserved player/provider regression tests.
- `npm run test:unit`: shared and backend behavioral tests.
- `npm run test:emulator`: isolated Firebase security/API tests; Java21 required.
- `npm run test:e2e`: actual web journeys in installed Chrome.
- `npm run dev:emulators`, `npm run dev:backend`, `npm run dev:web`: local services, each in its own terminal.

Use only `demo-radiobalu` for local tests. Production project is `radiobalu-abaa4`; no project creation, paid activation, DNS migration or publication is automatic. See [development](docs/development.md), [branding](docs/branding.md) and [implementation tasks](specs/001-radio-platform/tasks.md). Commands that require later backend work remain subject to task progress.

