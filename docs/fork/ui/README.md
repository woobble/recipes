# Frontend modernization baseline

This directory records the existing Tandoor frontend, its routes and shared
components, and the regression evidence used before any visual work. The
baseline is `dev/modern-ui` at `035dee3c3812b64392b699f3eaf0b3c486259e64`,
based on upstream release `2.7.12` (`53a109d37087ebc96d10cb2dbcb05b62b338cd30`).

The design specification is an input to this work. Its approved source file
`Tandoor-UI-Design-Specification-v1.0.md` was not present in the workspace at
the start of the audit. [The specification path](design-specification.md)
contains only an intake marker until the user supplies that document; it does
not reconstruct or replace the approved content. Visual and interaction
decisions remain open.

## Documents

- [Frontend architecture](frontend-architecture.md) records the current
  runtime, entry points, generated clients and high-risk integration seams.
- [Route inventory](route-inventory.json) is machine-readable and includes
  Vue routes, route guards, page data sources and Django/legacy surfaces.
- [Component inventory](component-inventory.json) lists the tracked Vue
  components and verified contracts for shared components.
- [Feature parity matrix](feature-parity-matrix.md) records the behavior that
  the eventual redesign must preserve.
- [Appearance architecture](appearance-architecture.md) describes the
  current theme and preference system and the choices still awaiting the spec.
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
- [Implementation roadmap](implementation-roadmap.md) is the staged plan for
  later work; design-dependent phase assignments are pending the approved
  specification.

The audit does not change application UI or business logic. It does not
promote this branch to `main` or publish an image.

See the [Goal 01 report](../goal-01-report.md) for validation results,
integration status and remaining limits.
