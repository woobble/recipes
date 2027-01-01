# Frontend modernization architecture and validation

This directory records the existing Tandoor frontend, its routes and shared
components, and the regression evidence collected before Goal 02. The
architecture baseline was `dev/modern-ui` at
`035dee3c3812b64392b699f3eaf0b3c486259e64`, based on upstream release
`2.7.12` (`53a109d37087ebc96d10cb2dbcb05b62b338cd30`). Goal 02 applies the
shared design system without changing page layouts, navigation or business
logic.

The approved source `Tandoor-UI-Design-Specification-v1.0.md` is preserved
verbatim in [design-specification.md](design-specification.md). Its SHA-256 is
`1af292abc6ba4012a11ce23b66fc87dea838315712f22c8de56a1777bd7e5bb3`.
Architecture, theme, navigation, feature parity and implementation sequence
are aligned to that v1.0 reference. The product name and final logo artwork
remain intentionally unselected.

## Documents

- [Frontend architecture](frontend-architecture.md) records the current
  runtime, entry points, generated clients, approved architecture decisions
  and high-risk integration seams.
- [Route inventory](route-inventory.json) is machine-readable and includes
  Vue routes, route guards, page data sources and Django/legacy surfaces.
- [Component inventory](component-inventory.json) lists the tracked Vue
  components and verified contracts for shared components.
- [Feature parity matrix](feature-parity-matrix.md) records the behavior that
  the eventual redesign must preserve.
- [Appearance architecture](appearance-architecture.md) maps the approved
  semantic tokens and Light/Dark/System behavior to current theme settings.
- [Design system](design-system.md) records the Goal 02 tokens, Vuetify
  defaults, Inter provenance and shared styling implementation.
- [Appearance implementation](appearance-implementation.md) records
  preference precedence, save behavior, theme bootstrap and limitations.
- [Navigation architecture](navigation-architecture.md) records the current
  shell and plugin extension points.
- [Upstream compatibility](upstream-compatibility.md) identifies likely
  conflict areas and an update review process.
- [Regression testing](regression-testing.md) records browser harness and
  fixture status.
- [Accessibility baseline](accessibility-baseline.md) records measured
  baseline findings without claiming conformance.
- [Performance baseline](performance-baseline.md) records reproducible build
  and browser measurements.
- [License and attribution](license-and-attribution.md) records current
  notices and integration points.
- [Implementation roadmap](implementation-roadmap.md) translates the
  approved specification into staged implementation and parity gates.
- [Branding amendment](branding-amendment.md) records the later owner-approved
  working identity without editing the original specification.
- [Branding implementation](branding.md) records the original assets,
  customization precedence, PWA behavior and legal limitations.
- [Application shell foundation](application-shell.md) records the shared
  brand integration points and retained shell behavior.

Goal 01 was an architecture audit and did not change product UI or business
logic. Goal 02 established shared visual foundations. Goal 03 adds branding,
About/source information and limited shell styling while retaining the
existing route and navigation structure. The exact Goal 03 integration and
validation record is in [goal-03-report.md](../goal-03-report.md).

See the [Goal 01 report](../goal-01-report.md) for the architecture baseline
and the [Goal 02 report](../goal-02-report.md) for design-system validation.
