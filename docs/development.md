# Web development

Use Node22.22.3 (see .nvmrc). Install with npm ci. npm run build produces the web application and backend; the browser output remains dist/radiobalu/browser for the existing Pages workflow. Source is apps/radio/src; shared platform-neutral code is in libs; apps/backend is the trusted Firebase API.

The intended verification commands are npm run test:unit, npm run test:angular, npm run test:emulator and npm run test:e2e. The Angular target preserves seven meaningful player/provider regressions rather than claiming the original generated Hello scaffold tests verify the new UI. Browser journeys verify the actual shell.

Firebase security tests require Java21 and emulator download access. Use only demo-radiobalu for tests; scripts reject a production project override. CHROME_BIN may select the local Chrome binary; Playwright uses installed Chrome rather than installing another browser.

npm run dev:emulators starts local Firebase services; npm run dev:backend starts the API; npm run dev:web starts Angular with its /api proxy. No server starts against production implicitly. Do not copy service-account credentials into the workspace. Native tools and builds are deferred until the Android stage.

The emulator launchers automatically select compatible Node 22 and Java 21+ from .tools, JAVA_HOME or PATH, and add their bin directories only to child processes. They do not change system PATH or download runtimes. npm run test:tooling checks runtime discovery, Windows PATH handling and demo-only target validation. Both npm run dev:emulators and npm run test:emulator use this launcher.
