# Goal 02 appearance implementation

## Preference values and storage

The upstream `UserPreference.theme` contract remains unchanged. Explicit
Light and Dark are stored as the existing `TANDOOR` and `TANDOOR_DARK`
server values. System is stored only as `appearance: "system"` inside the
existing `TANDOOR_DEVICE_SETTINGS` JSON object. No Django migration, model
field, OpenAPI enum or generated client change was introduced. The client
never sends `SYSTEM` or `system` to the server.

The local record is updated by object spread, retaining every unrelated
device preference. If browser storage is unavailable or malformed, a small
in-memory adapter allows the current page session to continue. System then
resolves from `prefers-color-scheme`; without matchMedia support the fallback
is Light.

## Resolution and precedence

The runtime resolver applies these rules:

1. A device-local System selection takes precedence over the server theme.
2. Otherwise, a cached or freshly loaded supported server preference selects
   Light or Dark. A completed API refresh replaces the cache unless a newer
   user appearance choice was made while the request was in flight.
3. If the server preference is genuinely absent, the bootstrap template's
   `data-server-theme` is used. A missing/invalid value resolves to System.
4. System uses the current operating-system color preference and watches for
   changes only while System is active. Explicit Light/Dark ignore OS changes.
5. Print mode resolves to Light and does not change the stored selection.

The appearance radio group reuses the upstream `Theme`, `Light`, `Dark` and
`System` translation keys. Some upstream locale files contain blank values for
`Theme` or `System`; the control falls back to the English key label in those
cases so all three choices keep a visible and accessible name without
changing the wider translation catalogs.

The app's `appearanceMode` represents the chosen radio (Light/Dark/System);
the effective mode is separately applied to the Vuetify theme, the
`data-appearance` attribute and the browser `color-scheme`. This keeps the UI
from incorrectly showing Dark selected just because the OS currently prefers
dark while System is selected.

## New and existing users

An empty or genuinely unset server preference resolves to System. Existing
stored `TANDOOR` and `TANDOOR_DARK` values remain explicit Light/Dark. The
current upstream model does not record whether `TANDOOR` was explicitly
chosen or was populated as an old default. Therefore an existing user whose
server value is `TANDOOR` remains Light until they select System. If the
upstream model also creates a new account with `TANDOOR` as its default, the
client cannot reliably distinguish that account from an explicit Light
choice; such a new account will initially remain Light. The System control
is available and this limitation is documented rather than silently
migrating users.

## Save behavior and account transitions

Choosing System writes the device-local override and updates the effective
theme without sending an unsupported API value. The settings view then
persists its other existing cosmetic values through the normal preference
update. Choosing Light or Dark queues a server PATCH with the supported enum;
after success it clears only the local appearance key and retains all other
device settings. On a failed request, the old local/server choice remains
active and the selection control returns to that choice. Saves are serialized
to avoid overlapping full-preference PATCH requests. A monotonically
increasing appearance revision prevents stale loads or saves from replacing a
newer user selection.

The store is refreshed when the existing shell moves from an account route
back to an authenticated route. The device-local System choice intentionally
applies across account changes on that browser. Explicit Light/Dark remain
per-user server data. Browser tests exercise login, logout, a second fixture
account and local settings preservation; they do not exercise real SSO.

## First paint and legacy pages

Both `cookbook/templates/frontend/tandoor.html` and
`cookbook/templates/base.html` expose only the non-sensitive effective
server theme as a data attribute. The external static
`cookbook/static/js/appearance-bootstrap.js` runs before styles and the SPA
mount, reads the device settings defensively, applies System from
`matchMedia`, and sets `data-appearance` plus `color-scheme`. It does not
generate inline script, access credentials or weaken the content security
policy. In the SPA, `data-appearance-managed="spa"` leaves ongoing OS-change
subscription to the Pinia store, so there is one active listener. The
store attaches it for System and removes it for explicit themes.

The shared foundation CSS is loaded by the SPA and legacy Django base
template. Existing custom-space CSS remains after the foundation stylesheet
on legacy pages. In the SPA, existing custom CSS, user nav color, space
branding and logos remain in place; visual review checks that they remain
visible. Native controls and scrollbars follow the same `color-scheme` value.

`HEADLESS_ONLY` and the existing scope middleware mean ordinary anonymous
account and informational legacy URLs are routed to the Vue login/app or
redirected before Django can render them. The real legacy template path is
therefore tested with an authenticated synthetic user. The SPA Login screen
is also part of the browser and axe suites. There is no separate legacy
allauth login redesign or authentication change.

## Printing and custom styling

The existing `print=true` query parameter makes the effective Vue theme
Light. It does not mutate `TANDOOR_DEVICE_SETTINGS` or the explicit server
preference. Existing print hiding and print CSS remain untouched. Space
custom CSS, custom logos/names and user navigation colors remain upstream
settings. They may override the foundation and can alter contrast; testing a
deployment-specific custom stylesheet remains the responsibility of that
deployment.

## Known limitations

- System is per browser/device; upstream has no compatible server enum.
- Legacy server-rendered login/signup flows are mostly headless SPA routes;
  no UI authentication workflow was changed.
- If local storage is denied, System works only for the current page session.
- The pre-mount script and runtime resolver implement the same precedence in
  two small pieces because Django must initialize appearance before Vue is
  available. Browser reload and account-switch tests cover the connection.
- Custom space styles can override colors and need separate contrast review.
- SSO providers including Pocket ID, plugin-specific surfaces, service worker
  update/offline behavior, and server-rendered setup for a fresh empty
  database were not exercised by this browser fixture.
