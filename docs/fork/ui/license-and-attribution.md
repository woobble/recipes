# License and attribution baseline

## Repository license

The tracked root `LICENSE.md` contains the Commons Clause v1.0 condition and
the GNU Affero General Public License version 3 text. The Commons Clause
notice names the upstream software and licensor. `README.md` also describes
the upstream AGPLv3 plus Commons Clause terms and preserves the upstream
license discussion. This fork must keep the complete upstream license text,
copyright and warranty notices, third-party notices and applicable Commons
Clause text intact. UI work must not remove them from source or distribution
packages.

The approved v1.0 specification requires accessible legal information in the
running application: copyright, disclaimer, applicable license, fork status,
source revision/link and upstream attribution. The baseline audit did not
find a dedicated entry. Goal 03 adds an About/legal dialog in the existing
authenticated user menu and preserves the Django-owned legal surfaces. The
dialog is an engineering implementation, not a completed legal review; have
qualified counsel review the notice text and license interpretation.

## Independent distribution and corresponding source

The distribution must identify itself as an unofficial modified Tandoor
Recipes fork, attribute the upstream project, state that it was modified and
expose the exact source revision of the running deployment. Current Git
history and immutable upstream release tags support revision traceability.
Each distributed build must provide the complete corresponding source,
including build scripts and the source needed to generate/install/run covered
software as required by the license. The Goal 03 dialog exposes the full
revision and source/license links only when the build receives a verified
40-character source SHA. The P01 preview workflow derives the upstream
release from the nearest reachable stable Git tag and passes it into the
same build. For Docker/OCI distribution, provide equivalent no-charge source
access from the distribution location and record the exact tag/commit per
image. This goal does not publish a production image.

The fork's Goal 00 foundation documentation records that no commercial
distribution or paid hosting is introduced. This UI baseline does not change
that distribution model. License interpretation, especially the interaction
between AGPLv3 and the Commons Clause condition, needs qualified legal review;
this document is an engineering inventory rather than legal advice.

## Third-party assets and notices

The frontend currently bundles Font Awesome Free icons and font files; its
package metadata and upstream Font Awesome notices distinguish icon, font
and software licenses. The Django static tree includes Font Awesome styles,
Poppins font files, Bootstrap-era assets and PDF.js with its own license and
font notices. `cookbook/static/pdfjs/` contains license texts for PDF.js,
Foxit fonts, Liberation fonts, OpenJPEG and related dependencies. Frontend
package metadata contains the remaining direct and transitive package license
information. No consolidated third-party notice document was found in the
tracked root.

The approved specification selects Inter, locally bundled with applicable
license notices and a system sans-serif fallback. Goal 02 recorded the exact
font provenance and notice. Goal 03 adds original minimalist icon and
wordmark artwork documented in [branding.md](branding.md). The owner-approved
working name does not establish trademark clearance or permission; confirm
those questions before treating it as a cleared public brand. The existing
Font Awesome/Vuetify icon system remains. Recipe photos continue to come from
authorized recipe data; no mockup photography was introduced.

## Integration checklist for later UI work

- Preserve the complete `LICENSE.md`, Commons Clause, copyright, warranty,
  attribution and existing third-party notices in source/distribution
  packages; prominently mark modified versions and relevant dates.
- Keep the Goal 03 accessible About/legal information accurate as notice and
  source-build behavior evolves; review it with qualified counsel.
- Provide corresponding source with the covered build and no-charge access
  from the distribution location for any image; verify it resolves to the
  exact revision.
- Audit Inter, icons, original logo artwork, photos and other assets before
  bundling them and include required provenance/license notices.
- Keep this as personal self-hosting/free publication. Do not sell the
  software or provide paid hosting deriving entirely or substantially from
  Tandoor functionality without separate authorization and legal review.
- Obtain legal review for the AGPLv3/Commons Clause interaction, final notice
  text and any proposed trademark use. Do not rely on ambiguity to remove the
  Commons Clause.

## Goal 02 Inter asset record

The design system now bundles Inter 4.1 variable WOFF2 regular and italic
files from the [official Inter release](https://github.com/rsms/inter/releases/latest).
The exact [SIL Open Font License 1.1](https://github.com/rsms/inter/blob/master/LICENSE.txt)
text is preserved at `cookbook/static/fonts/OFL-1.1-Inter.txt`. The static
assets are served locally; there is no Google Fonts or other external font
request. Full file sizes and SHA-256 values are in
[design-system.md](design-system.md). Latin, Greek, Cyrillic and additional
symbol coverage were checked with `fc-scan`; CSS retains system sans
fallbacks for scripts outside the bundled font's coverage.

This font addition does not change the root AGPLv3/Commons Clause conditions,
the existing third-party notices, or the requirement to provide corresponding
source for a distributed build. Goal 03 adds an About/legal dialog with
upstream and fork repository links, unofficial-fork status, the build's
reachable upstream release when verified, license notice, and full source and license links
pinned to an embedded full source SHA when available. A local build without
verified metadata says that its revision is unverified. The dialog does not
reproduce or replace the full LICENSE.md; the complete root license and all
third-party notices remain in the source distribution. Preserve the Inter
notice whenever these static assets are packaged.
