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

## Compatibility choices to evaluate

`System` is absent from the upstream preference enum. A database migration or
an upstream API schema change would widen the fork's maintenance and sync
surface. Existing device preferences already use local storage, so a
frontend-only appearance value is a plausible isolated option; it would be
per device and must not be sent as an unsupported `UserPreference.theme` API
value. The final choice must consider the approved specification and whether
the expected preference is device-local or follows the user between devices.

Other alternatives have different costs:

| Option | Benefit | Cost and compatibility risk |
|---|---|---|
| Add `System` to Django `UserPreference.theme` | Server-backed selection follows a user across devices | Requires schema, serializer and generated client changes that upstream does not have; likely repeated merge work |
| Store an appearance mode in existing device settings | No backend migration; uses the existing local-storage channel | Per-browser/device; must be kept separate from upstream theme enum values |
| Derive theme from OS without persisted mode | Small implementation | Cannot represent an explicit user choice of Light or Dark and does not satisfy a three-mode selector |

No option is selected in this audit because the approved source document was
not available. The final plan should be to keep Vuetify themes as the rendering
mechanism, use semantic tokens rather than broad CSS overrides, and review the
server-rendered template and legacy pages alongside the Vue app. Concrete
token names and mappings remain pending the spec.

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
