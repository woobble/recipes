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
source revision/link and upstream attribution. The audited Vue shell and
server templates did not show an obvious dedicated legal/about entry. Add a
prominent item through the existing user/help or secondary navigation and a
reachable page/dialog; retain all applicable Django-owned legal surfaces.
Have qualified counsel review the final notice text and applicable license
interpretation.

## Independent distribution and corresponding source

The distribution must identify itself as an unofficial modified Tandoor
Recipes fork, attribute the upstream project, state that it was modified and
expose the exact source revision of the running deployment. Current Git
history and immutable upstream release tags support revision traceability.
Each distributed build must provide the complete corresponding source,
including build scripts and the source needed to generate/install/run covered
software as required by the license. The audited runtime template does not
currently expose the fork revision or corresponding-source link. Add a
prominent, no-charge link in the running UI for the exact revision, not the
moving default branch. For Docker/OCI distribution, provide equivalent
no-charge source access from the distribution location and record the exact
tag/commit per image. No production image is being distributed or published
as part of Goal 01.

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
license notices and a system sans-serif fallback. Before bundling, verify the
exact font files, provenance, redistribution terms and required notices. The
specification also requires original minimalist icon/wordmark artwork,
distinct from Tandoor's logo, but leaves final artwork and product name
unselected. Do not invent them. Check the final name/icon for trademark
conflicts before public branding; no explicit usage policy or permission was
established in the earlier review. Use the existing Font Awesome/Vuetify icon
system initially, without adding a competing icon framework. Recipe photos
must come from authorized recipe data; use an original neutral placeholder
when a recipe has no image. Do not distribute mockup photography or external
imagery without verified rights.

## Integration checklist for later UI work

- Preserve the complete `LICENSE.md`, Commons Clause, copyright, warranty,
  attribution and existing third-party notices in source/distribution
  packages; prominently mark modified versions and relevant dates.
- Add accessible legal/about information in the app, with applicable license,
  disclaimers, unofficial status, upstream attribution and exact source
  revision/link.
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
source for a distributed build. The running application still lacks the
Goal 01 requested exact-source/legal information surface. Goal 02 did not add
a product name, logo, license text, revision link or corresponding-source
screen; this remains a later product/legal integration item. Preserve the
Inter notice whenever these static assets are packaged.
