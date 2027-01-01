# Branding implementation

## Identity and attribution

The application display name is **Tandoor**. **Tandoor Modern** is the owner-approved working designation for this independent fork. Public interfaces identify the fork as unofficial; nothing in this implementation claims upstream maintenance, endorsement, or trademark permission. See the [branding amendment](branding-amendment.md) for scope and legal limits.

The original design specification remains unchanged. The horizontal wordmark is lowercase `tandoor`; the running Vue and Django interfaces render its text in the existing locally bundled Inter family. The brand icon has light, dark, and monochrome vector variants. The design is a compact recipe page and cooking vessel composition, with no imported upstream or third-party artwork.

## Assets

Canonical sources live at `cookbook/static/assets/modern-ui/` and are imported by Vue from those same files. No duplicate icon source is maintained.

| Asset | Purpose |
| --- | --- |
| `tandoor-mark-light.svg` | Sage and dark mark for light surfaces |
| `tandoor-mark-dark.svg` | Pale sage mark for dark surfaces |
| `tandoor-mark-mono.svg` | Single-color mark |
| `tandoor-wordmark-light.svg`, `tandoor-wordmark-dark.svg` | Horizontal vector wordmark source |
| `tandoor-mark-maskable.svg` | Full-bleed PWA safe-area source |
| `tandoor-icon-{32,128,144,180,192,512}.png` | Raster favicon, tile, and PWA sizes |
| `tandoor-icon-maskable-512.png` | Maskable PWA icon |

The PNGs are reproducibly rendered from the SVG files by the isolated Playwright test workspace:

```sh
LD_LIBRARY_PATH=/tmp/goal02-browser-deps/rootfs/usr/lib/x86_64-linux-gnu \
  npm --prefix tests/browser run build:brand-assets
```

To regenerate the review sheet in the repository:

```sh
BRAND_PREVIEW_DIR="$PWD/docs/fork/ui/assets/goal-03-branding" \
LD_LIBRARY_PATH=/tmp/goal02-browser-deps/rootfs/usr/lib/x86_64-linux-gnu \
  npm --prefix tests/browser run build:brand-assets
```

The [branding overview](assets/goal-03-branding/branding-overview.png) shows the light, dark, monochrome, and wordmark variants. The illustration was created for this fork as hand-authored SVG paths from an assistant-generated visual exploration. It uses no external image source or third-party logo artwork. These assets are part of the modified distribution and are included with the repository licensing and notices; that statement is not legal advice or a trademark clearance.

## Build provenance

The P01 preview workflow checks that the selected full SHA is an ancestor of
`dev/modern-ui` and that all three required Fork CI jobs passed for it. From
that checked-out commit it reads the Git committer timestamp (`git show
-s --format=%cI`), normalizes it to UTC, and derives the nearest reachable
numeric stable release tag (`git describe --tags --abbrev=0`), then passes
those values to Vite. The
About dialog links to the exact immutable tree and license paths, identifies
the upstream release only when that reachable tag is available, and displays
the source commit timestamp in UTC. The existing `sha-<full-sha>` image tag
remains the build identifier; no separate version scheme or runtime GitHub
lookup was added. A local build without verified inputs says that its source
revision and upstream release are unverified. A Git source link by itself
does not replace complete corresponding-source access from any future image
distribution location.

## Customization precedence

The existing upstream settings retain priority:

1. If the user has hidden the navigation logo, the authenticated shell continues to hide it.
2. A space `nav_logo` is displayed as supplied, without recoloring, cropping into a new mark, or appending the fork wordmark.
3. Otherwise, the new default lockup is shown. It chooses its light or dark version from the actual configured navigation background when that background is a supported color value; otherwise it follows the effective Vuetify appearance.
4. Django favicon and PWA icon slots keep each configured per-space image. The default maskable icon is omitted when a space has configured custom icon files because a custom image is not assumed to be safe inside a mask.
5. A configured space `app_name`, navigation color, navigation text setting, space theme, and custom CSS remain in effect.

The upstream `UserPreference.nav_bg_color` field materializes `#ddbf86` as its default and cannot distinguish that default from a user deliberately choosing the same value. This goal preserves every stored user color rather than rewriting or reinterpreting it. Consequently, older and newly created user records with that stored value keep the gold navigation surface; the new sage identity appears in the application mark, neutral canvas, and design-system accents. Unauthenticated Django and SPA shells use the new sage/neutral fallback.

Space switching continues to use the existing store and reload flow. Branding is read from the newly loaded active space after the reload. Logout and account changes continue through the existing authentication initialization.

## PWA and legacy surfaces

The served manifest keeps its current URL, start URL (`./`), scope (`.`), shortcuts, share target, and service-worker registration contract. Its display name falls back to `Tandoor` and preserves an explicitly configured space name. The static manifest template retains its existing start URL and scope. No manifest `id`, database field, or installation identity was introduced.

The Django base template applies the icon and wordmark to legacy
authentication, account, and error pages that extend it; their document title
keeps the existing page label and appends the configured app name. The
standalone first-user setup page uses the same mark, Inter foundation,
unofficial-fork label, and early System appearance bootstrap. `system.html`
now identifies the fork. The SPA uses the same canonical SVGs and the
existing Tandoor route and navigation behavior. Outgoing mail templates are
not fork-owned in the tracked tree, and print recipe content remains
upstream-owned; this goal changes neither notification behavior nor print
content.

The existing PWA and print integrations remain in place. Custom logos and the existing print-mode navigation suppression are preserved.
