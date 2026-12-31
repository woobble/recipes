# Release process

## Stable upstream updates

The automatic upstream workflow creates pull requests into `dev/modern-ui` only after a stable upstream tag has been fetched and the candidate merge has passed its validation steps. Review the upstream commit, source diff, licensing changes, and Fork CI results before merging. Conflicts and failed checks require manual resolution.

## Fork production releases

`main` is the production line. A production release is a separate pull request from `dev/modern-ui` to `main` after the development branch has passed Fork CI and the application change has been reviewed. Stable upstream sync automation never writes to `main` and does not publish releases or containers.

Retain the upstream release tag and merge commit in Git history. When a fork release tag is introduced, associate it with the exact source commit and record both the corresponding upstream release tag and peeled upstream commit in the release notes.

## Future distribution traceability

No commercial distribution, paid hosting, or image publication is introduced by Goal 00. If distribution is added later, build from a tagged commit and record the full commit SHA, upstream tag and commit, and the complete corresponding source location with each binary or container artifact. Container images should carry OCI source and revision labels and remain reproducible from that source. Include all license and third-party notice files in source distributions.
