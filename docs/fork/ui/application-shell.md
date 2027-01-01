# Application shell foundation

Goal 03 keeps `vue3/src/apps/tandoor/Tandoor.vue` as the single Tandoor shell. It does not create another app or move shell state, route guards, authentication initialization, or navigation providers.

The shell now uses the fork-owned `modern-ui/components/branding/BrandLockup.vue` for the default mark and wordmark. The component uses the existing Vuetify theme and semantic token layer. For an explicit user or space navigation color, it selects a contrast-appropriate mark from the configured surface; this selection affects only the fork-owned default asset. The existing space logo is passed through unchanged.

The existing app bar gains a subtle semantic divider. The shared Vuetify card-subtitle default uses full theme text opacity so metadata remains readable on the approved light and dark surfaces. A scoped opacity adjustment keeps the disabled file-upload prompt readable on the light surface while preserving its disabled state. The neutral canvas, global search, create/import menu, avatar and account menu, dynamic drawer entries, existing mobile bottom navigation and bottom sheet, banners, help link, setup redirects, plugin entries, and print suppression remain in their current upstream-owned locations. No navigation destinations or breakpoints change in this goal.

An `AboutDialog.vue` is reachable from the existing authenticated user menu. It describes the upstream project and unofficial fork, preserved licensing notices, upstream and fork repositories, the integrated upstream release when the preview build can derive a reachable stable tag, and the exact fork source when the frontend build receives a valid full 40-character revision. Source and license URLs are pinned to that revision. When available, the Git committer timestamp is shown as UTC metadata. Local builds without verified metadata say so and make no exact-source claim. The component performs no runtime GitHub request.

Vue document titles keep their translated page title and append `Tandoor`; pages without route titles use `Tandoor`. Django base-template page titles append the configured application name, whose fallback is `Tandoor`. The standalone setup page uses the Tandoor name. The unauthenticated SPA shell and Django base navbar expose the unofficial-fork label. This is a conservative attribution surface, not a completed trademark review.

Goal 04 remains responsible for the responsive navigation redesign and page-layout changes.
