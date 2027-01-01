# Goal 03b: Correct the Tandoor Modern Logo

## State

This report records the approved correction on
`fix/goal-03b-logo-correction`, based on `dev/modern-ui` at
`b8284631f3f7d3e0f368f77aa2b9d13d4d54c51b`. The application owner approved
the rendered replacement in this conversation. The approved artwork is now
the current branding overview. Integration is through PR #36 targeting
`dev/modern-ui`; branch protection continues to require `application`,
`docker`, and `workflow-validation` on the current PR head. The PR's exact-head
check results are the current record of required CI.

`main` remains at `c67abc92375e462d31b901f45df1be21604897cb`. No upstream refs,
production image tags, preview deployments, application behavior, or PWA
identity were changed. The approved Goal 01 design specification is unchanged
and still hashes to
`1af292abc6ba4012a11ce23b66fc87dea838315712f22c8de56a1777bd7e5bb3`.

## Artwork correction

The Goal 03 mark combined a recipe document with a cooking pot. The page
geometry crossed the vessel and lid, creating a visibly merged shape. This
correction removes the page entirely and uses a simple centered vessel with
handles, a separate lid, and a centered knob. Sage and dark variants use the
existing approved palette. The lowercase Inter wordmark remains unchanged in
identity and typography.

`cookbook/static/assets/modern-ui/tandoor-mark-source.svg` is the canonical,
uncolored geometry source. `tests/browser/generate-brand-assets.mjs` derives
the light, dark, monochrome, wordmark and maskable SVGs plus existing PNG
sizes from those two source paths. There is no separately drawn variant
geometry. The approved review sheet is
`docs/fork/ui/assets/goal-03-branding/branding-overview.png`. The old Goal 03
review is retained as `branding-overview-goal03-original.png` in that
directory.

The approved artwork was rendered with the browser-based generator and visually
inspected at 16, 24, 32, 48, 128 and 512 px, on white, dark and existing gold
navigation backgrounds, and as standalone light, dark, monochrome and
maskable artwork. Raster files have their declared dimensions; regular icons
have transparent corners and the maskable PWA icon has an opaque background.
The browser test checks identical path data in every generated SVG, Inter
wordmark markup, favicon link paths, PWA manifest paths, raster dimensions,
and the maskable icon's pixel bounds against its 80% safe area.

## Preserved behavior

This is a static-art and test/documentation change. It does not change the app
name or fork designation, theme tokens, custom user/space logos, `Show Logo`
preference, navigation colors or structure, appearance preferences, About
information, revision metadata, authentication, API behavior, manifest
identity, or service-worker contract. The approved sheet is the current
overview and the previous Goal 03 sheet remains historical.

## Validation evidence

| Check | Result |
| --- | --- |
| Brand asset generation | Passed with `npm --prefix tests/browser run build:brand-assets` |
| Browser regression suite | 26 passed in 3.6 minutes, including the 23 existing tests and three branding additions; asset tests verified manifest/favicon paths and maskable safe area |
| Django system check | Passed, no issues reported |
| Existing manifest view test | Passed, 1 test |
| Local Docker image build | Passed with a local-only candidate tag; no image was pushed |
| Workflow actionlint | Passed using `rhysd/actionlint:1.7.12` in Docker |
| Workflow/config YAML validation | Passed locally for Dependabot, MkDocs, preview Compose, Docker Compose and Kubernetes YAML |
| Accessibility scan | Two standalone runs passed; both had zero color-contrast nodes. Findings varied across runs, as detailed below |
| Required GitHub checks | Protected PR #36 requires `application`, `docker`, and `workflow-validation` on its current head; see PR #36 for exact run results |

## Signed commit provenance

The artwork, test, and branding-overview commits use the repository-configured
author and committer identity `Felix Sternberg <felix@sternberg.cx>` and the
configured ED25519 SSH signing key
(`SHA256:tj9fU5dBQw8R2YwIH0rGmyqmppaKGvHT5Wzs7ebNck8`). Each was checked with
`git verify-commit`. This report is also committed using that configuration;
the complete commit list is available in PR #36.

| Scope | Commit |
| --- | --- |
| Canonical art and generator | `42b15b89c64759bec7479ff31f0df56082d0a769` |
| Browser regression checks | `16c0a8b3290386cf82397e6a434b64e7cc9be602` |
| Branding docs and overview | `5e2d5d6e210016a97ff9b41cb35a1d77e0c1f35a` |

The accessibility scan evaluates 16 fixture states at 1280 × 900. The two
current standalone runs reported respectively 73 occurrences on 189 nodes
and 71 occurrences on 178 nodes. Both reported zero `color-contrast` nodes.
The saved Goal 03 run reported 68 occurrences on 174 nodes. The current runs
show fixture timing variation in ARIA/name/label findings, including an
`aria-command-name` rule not in the saved run. This correction changes static
art and test code only; it does not change application DOM, CSS or behavior.
The counts are recorded as a variable inherited fixture baseline rather than
claimed as a clean accessibility result.

The full suite also built the production frontend and generated screenshots;
artifacts are stored outside Git under
`/tmp/recipes-goal03b-browser-final2/` and
`/tmp/recipes-goal03b-accessibility/`. The reproducible capture command is:

```sh
PATH=/tmp/node-v22.22.2-linux-x64/bin:$PATH \
LD_LIBRARY_PATH=/tmp/goal02-browser-deps/rootfs/usr/lib/x86_64-linux-gnu \
PYTHON=/tmp/goal02-browser-env/bin/python \
UI_ARTIFACT_DIR=/tmp/recipes-goal03b-browser-final2 \
npm --prefix tests/browser test
```

The local candidate Docker image tagged `tandoor-goal03b-candidate:local` was
rebuilt from commit `00e6dc8a2759e8697780f5192ac99ce9abb02b72`. `version.py`
emitted that full source revision, and a container inspection verified all
14 corrected source, SVG and PNG assets were packaged. The local image was
not pushed and is not a preview or release artifact; no preview image digest
exists for this local-only build.

## Provenance and legal notes

The two geometric SVG paths were drawn for this fork and are not copied,
traced or derived from the upstream Tandoor logo or third-party artwork. The
wordmark uses the repository's existing Inter font. Asset SHA-256 values and
the generation command are recorded in [branding.md](ui/branding.md).
The original design specification is preserved. The owner's requested
working identity remains subject to the trademark and public-distribution
limitations documented in the existing branding and license documents.

## Integration state

The visual approval gate is satisfied. The full local browser suite passes.
PR #36 is the protected integration path. `main` remains unchanged. No
production image was published and no preview host was deployed. The existing
P01 workflow may publish its non-production preview image after a successful
push to `dev/modern-ui`; that workflow does not deploy the preview host.
