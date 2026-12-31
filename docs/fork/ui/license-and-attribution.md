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

The AGPL interactive-interface notice requirement is a design integration
point: provide a convenient, prominent place for copyright, no-warranty,
license and license-copy information. The audited Vue shell and server
templates did not show an obvious dedicated legal/about entry in the reviewed
paths. A final location and exact wording need review against the approved
design specification and legal advice; do not add a blanket legal claim in
this audit.

## Independent distribution and corresponding source

The eventual distribution should identify itself as an unofficial modified
Tandoor Recipes fork, attribute the upstream project, state that it was
modified and expose the exact source revision of the running deployment.
Current Git history and immutable upstream release tags support revision
traceability, and the release process should publish the matching source
archive or source repository commit with every distributed image. The
audited runtime template does not currently expose the fork revision or a
corresponding-source link. Add that integration only after selecting the
product/branding and deployment URL; no name or logo is selected here.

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

The approved specification calls for Inter, but the audit does not select or
download a font source. Before bundling Inter, verify the exact font files,
their license, provenance, redistribution terms and required notices. The
same review applies to any original logo artwork, recipe photography,
illustrations and icon additions. Do not copy images from mockups or external
sites without verified rights. Do not invent a brand name or logo.

## Integration checklist for later UI work

- Preserve root `LICENSE.md`, Commons Clause, attribution, copyright,
  warranty and third-party license files in source distributions.
- Add the appropriate legal/about navigation entry and link to the exact
  license copy after the approved design is available.
- Identify the unofficial fork and upstream attribution without implying
  official endorsement.
- Record modification and revision details in the release and runtime UI.
- Provide corresponding source for the exact distributed image/build and
  verify the link remains reachable for that revision.
- Audit fonts, icons, images and logo assets before bundling or distributing.
- Obtain legal review for unresolved license wording and the intended
  deployment model before commercial or paid-hosting activity.
