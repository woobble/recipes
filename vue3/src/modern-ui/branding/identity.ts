import lightMark from '../../../../cookbook/static/assets/modern-ui/tandoor-mark-light.svg'
import darkMark from '../../../../cookbook/static/assets/modern-ui/tandoor-mark-dark.svg'

export const applicationIdentity = Object.freeze({
    displayName: 'Tandoor',
    forkDesignation: 'Tandoor Modern',
    wordmark: 'tandoor',
    upstreamRepository: 'https://github.com/TandoorRecipes/recipes',
    forkRepository: 'https://github.com/woobble/recipes',
    mark: {
        light: lightMark,
        dark: darkMark,
    },
})
