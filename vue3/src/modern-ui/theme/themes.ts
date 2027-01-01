import {designPalettes, type DesignPalette, type EffectiveAppearance} from './tokens'

function toVuetifyColors(palette: DesignPalette) {
    return {
        background: palette.background,
        surface: palette.surface,
        'surface-variant': palette.surfaceSecondary,
        primary: palette.primary,
        'on-primary': palette.onPrimary,
        'primary-container': palette.primaryContainer,
        'on-primary-container': palette.onPrimaryContainer,
        'on-background': palette.textPrimary,
        'on-surface': palette.textPrimary,
        'on-surface-variant': palette.textSecondary,
        outline: palette.borderControl,
        'outline-variant': palette.borderSubtle,
        secondary: palette.secondary,
        'on-secondary': palette.background,
        success: palette.success,
        'on-success': palette.successOn,
        'success-container': palette.successContainer,
        'on-success-container': palette.success,
        info: palette.info,
        'on-info': palette.infoOn,
        'info-container': palette.infoContainer,
        'on-info-container': palette.info,
        warning: palette.warning,
        'on-warning': palette.warningOn,
        'warning-container': palette.warningContainer,
        'on-warning-container': palette.warning,
        error: palette.error,
        'on-error': palette.errorOn,
        'error-container': palette.errorContainer,
        'on-error-container': palette.error,
        // Keep legacy Tandoor/action-specific aliases used by existing pages.
        tandoor: '#ddbf86',
        save: palette.success,
        'on-save': palette.successOn,
        create: palette.success,
        'on-create': palette.successOn,
        edit: palette.info,
        'on-edit': palette.infoOn,
        delete: palette.error,
        'on-delete': palette.errorOn,
        cancel: palette.warning,
        'on-cancel': palette.warningOn,
        recipeImagePlaceholderBg: palette.surface,
    }
}

export const modernThemes = {
    light: {dark: false, colors: toVuetifyColors(designPalettes.light)},
    dark: {dark: true, colors: toVuetifyColors(designPalettes.dark)},
} satisfies Record<EffectiveAppearance, {dark: boolean, colors: Record<string, string>}>
