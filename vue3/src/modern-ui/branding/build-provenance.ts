const sourceRevision = import.meta.env.VITE_FORK_SOURCE_REVISION
const validRevision = typeof sourceRevision === 'string' && /^[0-9a-f]{40}$/i.test(sourceRevision)
const sourceDate = import.meta.env.VITE_FORK_SOURCE_DATE
const validSourceDate = validRevision && typeof sourceDate === 'string' && !Number.isNaN(Date.parse(sourceDate))
const upstreamVersion = import.meta.env.VITE_FORK_UPSTREAM_VERSION
const validUpstreamVersion = validRevision && typeof upstreamVersion === 'string' && /^v?\d+\.\d+\.\d+$/.test(upstreamVersion)

export const buildProvenance = Object.freeze({
    verified: validRevision,
    revision: validRevision ? sourceRevision.toLowerCase() : undefined,
    sourceDate: validSourceDate ? sourceDate : undefined,
    upstreamVersion: validUpstreamVersion ? upstreamVersion.replace(/^v/, '') : undefined,
    buildIdentifier: validRevision ? `sha-${sourceRevision.toLowerCase()}` : undefined,
    sourceUrl: validRevision
        ? `https://github.com/woobble/recipes/tree/${sourceRevision.toLowerCase()}`
        : undefined,
    licenseUrl: validRevision
        ? `https://github.com/woobble/recipes/blob/${sourceRevision.toLowerCase()}/LICENSE.md`
        : undefined,
})
