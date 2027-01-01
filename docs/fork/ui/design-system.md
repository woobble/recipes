# Goal 02 design system

## Scope and implementation boundary

Goal 02 applies the approved v1.0 visual foundation to the existing Vue 3,
Vuetify 3 and Django-rendered application. It does not change route structure,
page layout, navigation, backend behavior or the generated API contract. The
authoritative specification at [design-specification.md](design-specification.md)
is unchanged (SHA-256
`1af292abc6ba4012a11ce23b66fc87dea838315712f22c8de56a1777bd7e5bb3`).

The small fork-owned module is under `vue3/src/modern-ui/`:

- `theme/tokens.ts` reads the CSS palette at build time for Vuetify theme
  definitions, avoiding a second hard-coded color table.
- `theme/themes.ts` maps tokens to native Vuetify semantic roles and retains
  Tandoor and action aliases.
- `theme/component-defaults.ts` contains conservative shared defaults.
- `theme/appearance.ts` contains the pure Light/Dark/System and print
  resolution rules and safe local preference reader.
- `styles/foundation.css` imports the shared Django/Vue foundation stylesheet.

Font assets live in Django's existing static tree so Django templates and the
SPA use the same local files. Existing upstream pages and domain components
remain in their existing locations.

## Semantic palette

`cookbook/static/css/modern-ui-foundation.css` is the canonical palette and
the source read by Vuetify during the Vite build. `--ds-light-*` and
`--ds-dark-*` are the fixed approved tokens. `--modern-*` variables resolve
to the active appearance and are used only where there is no suitable
Vuetify role or where Django/vendor CSS needs the same token.

| Vuetify role | Light | Dark | Purpose |
|---|---|---|---|
| `background` | `#F7F8F5` | `#141715` | Application canvas |
| `surface` | `#FFFFFF` | `#1D221E` | Main surfaces |
| `surface-variant` | `#EDF0EB` | `#272E29` | Secondary surfaces |
| `primary` | `#41694E` | `#A4CDA9` | Primary actions and selected state |
| `on-primary` | `#FFFFFF` | `#19291B` | Content on primary fills |
| `primary-container` | `#E5EEE4` | `#2A3D2E` | Tonal/selected surfaces |
| `on-primary-container` | `#41694E` | `#A4CDA9` | Content on tonal surfaces |
| `on-background`, `on-surface` | `#222B24` | `#F1F4F1` | Primary text |
| `on-surface-variant` | `#606D63` | `#ABB6AC` | Secondary text |
| `outline` | `#78867B` | `#7D8B80` | Control boundaries |
| `outline-variant` | `#E0E6DF` | `#343D36` | Decorative boundaries |

The status text roles use the approved candidates: success `#27613B` /
`#9DD5A7`, info `#245C9C` / `#A9CCF6`, warning `#85540A` / `#F5CA79`, and
error `#A52D2D` / `#FFB4AB`. Each has a separate semantic container and an
explicit `on-*` color for filled states. Existing `save`, `create`, `edit`,
`delete`, `cancel`, `tandoor` and `recipeImagePlaceholderBg` aliases remain
available. `save`/`create`, `edit`, `delete` and `cancel` also have paired
`on-*` values mapped to their semantic foregrounds; action/status colors are
not all mapped to sage.

The upstream Tandoor theme styles contain legacy `!important` rules for
Bootstrap/Vuetify `.bg-*` classes. A narrowly scoped `.v-application` bridge
keeps filled Vuetify buttons and snackbars on their active theme tokens and
matching `on-*` colors. It does not replace Bootstrap controls or styles
outside the SPA.

`tandoor` retains its existing gold value for the existing shell's branding
bar. User- and space-specific navigation colors, custom CSS, logos and names
remain controlled by their existing settings. The new palette supplies
default Vuetify and Django foundation colors; it does not rewrite stored
space/user values. Existing custom-space CSS remains loaded after the shared
legacy stylesheet and is still reviewed as a possible contrast override.

## Typography and font provenance

The application uses locally bundled Inter 4.1 variable WOFF2 fonts with a
system sans-serif fallback. Sources are the [official Inter release](https://github.com/rsms/inter/releases/latest)
and the [Inter SIL Open Font License](https://github.com/rsms/inter/blob/master/LICENSE.txt).
The complete OFL 1.1 text is retained as
`cookbook/static/fonts/OFL-1.1-Inter.txt`. The license permits redistribution
under its conditions; the font remains distinct from application code and
must keep its notice. No runtime font CDN request is made.

| File | Bytes | SHA-256 |
|---|---:|---|
| `Inter-4.1-Variable.woff2` | 352,240 | `693b77d4f32ee9b8bfc995589b5fad5e99adf2832738661f5402f9978429a8e3` |
| `Inter-4.1-Variable-Italic.woff2` | 387,976 | `e564f652916db6c139570fefb9524a77c4d48f30c92928de9db19b6b5c7a262a` |
| `OFL-1.1-Inter.txt` | 4,380 | `262481e844521b326f5ecd053e59b98c8b2da78c8ee1bdbb6e8174305e54935a` |

The two WOFF2 files provide Inter's variable weight and italic axes, with
Latin, Greek and Cyrillic coverage and additional symbols as reported by
`fc-scan`. Existing system fallbacks remain in place for scripts not present
in the font. `font-display: swap` avoids blocking content on font loading.
Shared typography styles use Inter at the application root, retain the
existing icon stack, and set heading sizes without enlarging dense table or
editor controls. Long text still follows normal browser wrapping and zoom.

## Geometry and shared defaults

The stylesheet defines the approved spacing tokens `4, 8, 12, 16, 20, 24,
32, 40, 48, 64px`, control/card/dialog radii `8/12/16px`, and motion targets
`150/200/250ms`. Vuetify defaults are deliberately narrow:

| Component | Default |
|---|---|
| Buttons, text fields, text areas, selects, autocompletes and comboboxes | 8 px (`rounded="lg"` with Vuetify's 4 px base radius) |
| Cards | Flat, 12 px through the `rounded-modern-card` class |
| Checkbox, radio and switch active state | `primary` |
| Alerts | 8 px |
| Dialog card | 16 px scoped style |

The defaults apply only if a caller did not pass its own prop. Intentional
square/rounded variants, card borders, density, existing disabled states and
existing action colors remain available. Chips, tables, pagination, menus,
tooltips, progress indicators and toolbars retain their upstream variants;
this goal does not flatten or restyle every nested primitive. Floating
surfaces continue to use upstream overlay behavior. The reduced-motion rule
limits animation and transition duration when the user requests reduced
motion; its narrowly scoped `!important` declarations are needed to override
vendor/Vuetify transitions.

## Accessibility and visual validation

The palette was selected for the approved high-contrast text combinations;
the actual-rendered browser test checks representative application text and
filled success action contrast in both themes plus button/card radii. The
axe suite scans login and the main application screens under Light and Dark.
The visual suite compares the unchanged Goal 01 74 captures and adds two
System-mode captures. See [accessibility-baseline.md](accessibility-baseline.md),
[performance-baseline.md](performance-baseline.md), and
[regression-testing.md](regression-testing.md) for measured results and
remaining findings. These checks do not establish complete WCAG conformance.

## Maintenance

Review palette updates in the canonical CSS and theme mapping together. Do
not add per-component duplicate hex tables. Before an upstream sync, compare
`vue3/src/vuetify.ts`, the two Django templates, the user preference store,
global shell styles and any upstream CSS/vendor changes. Preserve existing
props and theme aliases and run both appearance and visual tests after
reconciliation.
