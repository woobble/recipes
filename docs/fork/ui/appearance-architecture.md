# Appearance architecture audit

## Current theme definitions

`vue3/src/vuetify.ts` creates the Vuetify instance with `defaultTheme: 'light'`
and two app themes named `light` and `dark`. Both define Tandoor semantic
colors such as `primary`, `secondary`, `success`, `info`, `warning`, `error`,
`save`, `create`, `edit`, `delete`, `cancel` and `recipeImagePlaceholderBg`.
The dark theme has its own recipe placeholder color. The current theme colors
are Tandoor's brown/orange palette, not the future fork palette.

`vue3/src/stores/UserPreferenceStore.ts` calls Vuetify `theme.change()` after
user preference loading. It selects dark only when the server-backed user
preference is `TANDOOR_DARK` and print mode is off; all other values select
light. There is no `prefers-color-scheme` listener or `System` branch.

`UserPreference.theme` is a Django database field and generated OpenAPI enum.
The current setting screen offers `TANDOOR` and `TANDOOR_DARK`; Django also
retains legacy Bootstrap-derived theme enum values. `Space` separately stores
space theme, custom CSS, app name, logo files, navigation color and text
color. User navigation color/logo preferences are applied by the Vue shell;
space branding can override them.

The preference store uses VueUse `useStorage` for device settings, user
preferences and cached server/space data. Device settings persist under
`TANDOOR_DEVICE_SETTINGS`; user preference data persists locally under
`TANDOOR_USER_PREFERENCE` and is also server-backed. The current
`DeviceSettings` type contains shopping, meal-plan, search and table display
preferences but no appearance field.

## Initialization and flash behavior

1. Vuetify starts with the `light` default in `vuetify.ts`.
2. `Tandoor.vue` mounts, then calls `UserPreferenceStore.init()`.
3. The store's VueUse storage objects can already contain a cached server
   preference; `init()` calls `updateTheme()` before its API promises finish.
4. Freshly loaded user preferences call `updateTheme()` again.
5. Django renders `theme_values` into the SPA template. It can include a
   custom space stylesheet and an inline dark-mode Multiselect override based
   on the server-side user preference.

This gives a cached preference a chance to apply early, but the root Vuetify
theme still starts as light. The server-side template style and client-side
Vuetify theme use separate sources and can momentarily disagree. No explicit
`color-scheme` declaration or operating-system preference listener was found
in the audited Vue/template source.

## Approved appearance target

The v1.0 specification selects Light, Dark and System, with System as the
default. System follows `prefers-color-scheme` and responds to OS changes.
Both themes use the approved semantic palette and Inter, with a 4 px-based
spacing scale, 12 px default card radius, 8 px fields/buttons, 16 px dialogs,
flat cards, restrained temporary elevation and reduced-motion behavior.
The specification and exact values are preserved in
[design-specification.md](design-specification.md).

### Vuetify and CSS token mapping

| Approved token | Light / Dark | Recommended integration |
|---|---|---|
| `background` | `#F7F8F5` / `#141715` | Vuetify `background` |
| `surface` | `#FFFFFF` / `#1D221E` | Vuetify `surface` |
| `surface-secondary` | `#EDF0EB` / `#272E29` | Scoped `--modern-surface-secondary` token; use only for secondary surfaces |
| `primary` | `#41694E` / `#A4CDA9` | Vuetify `primary`; retain existing semantic aliases and action roles |
| `on-primary` | `#FFFFFF` / `#19291B` | Vuetify `on-primary`; test every filled/button state |
| `primary-container` | `#E5EEE4` / `#2A3D2E` | Vuetify `primary-container` for selected/tonal surfaces |
| `on-primary-container` | `#41694E` / `#A4CDA9` | Vuetify `on-primary-container` |
| `text-primary` | `#222B24` / `#F1F4F1` | `on-background` and `on-surface` aliases |
| `text-secondary` | `#606D63` / `#ABB6AC` | Scoped `--modern-text-secondary` or `on-surface-variant` after contrast validation |
| `border-subtle` | `#E0E6DF` / `#343D36` | `--modern-border-subtle`; decorative only |
| `border-control` | `#78867B` / `#7D8B80` | `--modern-border-control`; identify necessary control outlines |
| `focus-ring` | `#41694E` / `#A4CDA9` | `--modern-focus-ring`; retain clear keyboard focus |

Keep Vuetify/Tandoor `success`, `info`, `warning`, `error`, `save`, `create`,
`edit`, `delete` and `cancel` semantics distinct from branding. The
specification gives candidate semantic text colors for normal surfaces:

| Existing role | Light text color | Dark text color |
|---|---:|---:|
| `success` | `#27613B` | `#9DD5A7` |
| `info` | `#245C9C` | `#A9CCF6` |
| `warning` | `#85540A` | `#F5CA79` |
| `error` | `#A52D2D` | `#FFB4AB` |

Map those to the existing roles and test text, filled, hover, pressed,
disabled and focus combinations. Do not recolor every existing alias to sage.
Decorative borders must not be the only indication of a control or status.

A token-pair preflight against the specification's listed base colors gives
13.69:1 for light primary text/background, 5.10:1 for light secondary text,
6.26:1 for white on light primary, 5.27:1 for light primary-container text,
16.29:1 for dark primary text/background, 8.61:1 for dark secondary text,
8.65:1 for dark on-primary and 6.58:1 for dark primary-container text. These
are simple color-pair calculations, not a rendered-state accessibility audit;
status fills, photos, disabled/focus states, custom space themes and control
boundaries still require browser measurement.

Typography and geometry should be represented as semantic tokens and
component defaults, not page-by-page values: Inter with a system sans-serif
fallback; body 14–16 px, reading text 16 px, instructions 16–18 px; headings
28–32 px / 20–24 px; line-height about 1.5; sentence-case labels; numeric
nutrition values with tabular figures; long translated text should wrap and
remain discoverable. Use spacing steps 4, 8, 12, 16, 20, 24, 32, 40, 48 and
64 px; card, control and dialog radii 12/8/16 px. The approved 44 × 44 px
frequent-action target, 4:3 card imagery and 150–250 ms motion are targets to
validate in the browser.

## Preference storage and startup recommendation

Keep the upstream `UserPreference.theme` enum limited to supported Light and
Dark values. Use the existing `DeviceSettings` local-storage record for a
System mode; never send `System` to the generated API client. When a user
selects Light or Dark, continue saving the corresponding existing server
preference and clear any device-local System override. This uses the current
settings paths without a migration and keeps legacy/server surfaces aware of
explicit Light/Dark choices.

When System is active, resolve the effective Vuetify theme from
`window.matchMedia('(prefers-color-scheme: dark)')`, subscribe to changes only
while System is selected, and remove listeners when the store/app is disposed.
Use the same effective choice for a pre-mount root `data-theme`/`color-scheme`
initializer and shared Django template styles so SPA, allauth, setup and other
legacy pages do not disagree. Keep the server value as fallback when no
device-local System selection exists. Test storage-disabled, first-visit,
signed-out, cached, stale-server, print and OS-change cases.

There is a migration ambiguity the spec does not decide: current
`UserPreference.theme` values do not reveal whether Light was explicitly
chosen or is only the old default. Recommended behavior is to preserve
existing server Light/Dark values and make System the default for new or
unset device preferences. If product intent is that all existing installations
switch to System, that needs an explicit compatibility decision and browser
review; do not silently overwrite a stored user selection. System is
device-local until upstream provides a compatible server enum.

Space theme, custom CSS, names, logos and navigation colors remain separate
existing user-controlled settings. The new product palette is the fallback;
do not overwrite space branding. Verify interaction between a space's custom
stylesheet and both product themes, especially contrast and logo visibility.

## Goal 02 implementation update

The recommended approach above is now implemented without changing the user
preference API. Exact runtime precedence, early initialization, save failure
handling, user/account transitions, print behavior and legacy limitations
are recorded in [appearance-implementation.md](appearance-implementation.md).
The small implementation uses `TANDOOR_DEVICE_SETTINGS.appearance =
"system"`, keeps explicit Light/Dark server-backed, runs a static bootstrap
before Vue, and applies both themes through the existing Vuetify instance.

The shared palette is defined once in
`cookbook/static/css/modern-ui-foundation.css`; `tokens.ts` reads it at Vite
build time to create the Vuetify theme colors. `vue3/src/modern-ui/styles/`
and the server-rendered base template import the same CSS. The SPA and
authenticated legacy Django template received the same initial color-scheme
and Inter foundation. Anonymous Django pages that are not in the existing
middleware allowlist still redirect to the SPA login; authentication routing
was not changed.

Browser validation now covers explicit and system modes, OS changes, reload,
account transition, print, storage preservation, unavailable preference
save, genuinely unset settings, legacy template appearance, reduced motion,
representative rendered contrast and component radii. The System option is
device-local. Existing stored `TANDOOR` / `TANDOOR_DARK` values are preserved.
Since upstream does not record whether `TANDOOR` is user-selected or a new
account's default, an account created with that default cannot be reliably
made System by default without changing upstream schema or silently changing
an existing choice. That compatibility limit remains intentional.

### Alternatives and maintenance

| Option | Benefit | Cost and compatibility |
|---|---|---|
| Add System to the Django enum/API | Could follow a user across devices | Requires migration, serializer and generated-client changes absent upstream; rejected for this UI baseline |
| Store only System locally and keep Light/Dark server-side | Uses existing storage/API; avoids unsupported values and migrations | System is per-device; legacy template initialization needs a shared early theme path |
| Store all three modes only in device settings | Simple per-device state | Disconnects explicit Light/Dark from existing server preferences and can make legacy pages inconsistent; not recommended |
| Derive theme only from OS | No setting UI or storage | Cannot represent explicit Light/Dark choices; does not meet the approved three-mode control |

## Existing integration points

- Vuetify tokens and global component defaults: `vue3/src/vuetify.ts`.
- User/device/space settings and theme application:
  `vue3/src/stores/UserPreferenceStore.ts` and
  `vue3/src/types/settings.ts`.
- User appearance control: `vue3/src/components/settings/CosmeticSettings.vue`.
- Space theme, logo and navigation settings: `SpaceEditor.vue`, Django
  `Space`, `UserPreference`, generated OpenAPI models and theme tags.
- Early metadata and custom CSS: `cookbook/templates/frontend/tandoor.html`;
  legacy Django template styling remains in `cookbook/templates/base.html`.
- Existing component-specific global theme adaptations: `Tandoor.vue`,
  especially calendar, Multiselect, editor and dark link styles.

## Risks to cover later

- Keep `Space` branding separate from the fork's product palette and preserve
  existing custom logo/theme behavior unless the approved specification says
  otherwise.
- Avoid changing enum values accepted by upstream serializers.
- Keep server-rendered account/setup/legacy pages usable in both appearance
  modes.
- Follow system changes live only while System is selected; remove listeners
  on teardown and test browser capability fallbacks.
- Apply the effective theme before screenshot capture and as early as the
  current mount architecture safely permits.
- Verify high contrast and theme colors on calendar, Multiselect, Markdown
  editor, product-tour popovers, dialogs, tables and print output.
