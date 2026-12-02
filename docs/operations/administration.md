# Local administration

Use the existing demo-only setup:

1. Run npm run dev:emulators.
2. In another terminal, run npm run seed:emulators once while emulators are running. No environment variables need to be copied between terminals.
3. Restart npm run dev:backend after backend code changes.
4. Run npm start and open http://127.0.0.1:4200/admin.
5. Choose Use local test administrator.

The demo button is available only in the demo frontend environment. Listener playback requires no sign-in. Production Google sign-in grants no authority by itself: the API requires a verified admin claim and a live active admin membership. Use the existing trusted bootstrap script for actual operator-approved role provisioning; there is no public grant-role endpoint.

## Content

Create a draft under Shows, Presenters, Discover articles or Station pages. Add structured paragraphs, headings, lists or links; arbitrary HTML is not accepted. Save before publishing. Unsaved draft changes disable Publish. A conflict requires reloading the saved version rather than overwriting another administrator.

Publish presenters and approve referenced images before publishing a show/article. Shows can reference multiple presenters. Information pages use fixed About, Contact, Ways to Listen and Privacy keys. Changing a slug does not release the old address to another entity; no old-slug redirect is invented.

Changes saved to already published content become public immediately. Unpublish returns it to draft and makes public detail requests return 404.

## Images

Choose PNG/JPEG/WebP up to 5 MiB. The server fully decodes images, caps dimensions at 16 million pixels and strips embedded metadata. Record a source/credit and permission/licence reference. Upload, preview privately, then approve. Public URLs contain the checksum and check approval each time; revocation blocks new public GET/HEAD requests. No permanent Storage download URL is issued.

Uploads use a five-minute owner-bound capability, Bearer identity and App Check. Stored bytes are immutable; changed bytes need a new upload. Already downloaded user copies cannot be erased.

## Schedule

Use a published show, weekdays, local start, duration and an IANA source zone. Add date exceptions for cancellations or changed times. A nonexistent daylight-saving time is rejected; an ambiguous date requires an explicit offset, for example 120 or 180 minutes in Bucharest.

Saving replaces future occurrences and retains past rows. A bounded hourly refresh maintains the future window without changing the editor revision; its cursor/health lives in scheduleRefresh/balu. Invalid series emit SCHEDULE_REFRESH_REQUIRES_ATTENTION with a safe series ID. No remote scheduler has been activated.

## Requests

Open Requests to review private entries and their permission-to-use choice. Mark reviewed, selected/declined, closed or reopen where permitted. Selection does not queue or broadcast audio. Every read/write enforces expiry, reopening cannot extend it, and the UI clears expired detail.

Sessions and private responses are kept in memory. Signing out clears the private view. Refreshing the browser requires signing in again.

## Hosted release

Google provider/domain settings, App Check, real administrator memberships, private bucket IAM, actual indexes and scheduler/monitoring readiness remain explicit preview/release checks. See submissions.md for write-verification and privacy setup. This local workflow does not deploy Firebase resources or switch hosting.
