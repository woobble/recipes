import foundationCss from "../../../../cookbook/static/css/modern-ui-foundation.css?inline"

export type AppearanceMode = 'light' | 'dark' | 'system'
export type EffectiveAppearance = 'light' | 'dark'

export type DesignPalette = {
    background: string
    surface: string
    surfaceSecondary: string
    primary: string
    onPrimary: string
    primaryContainer: string
    onPrimaryContainer: string
    textPrimary: string
    textSecondary: string
    borderSubtle: string
    borderControl: string
    focusRing: string
    secondary: string
    success: string
    successOn: string
    successContainer: string
    info: string
    infoOn: string
    infoContainer: string
    warning: string
    warningOn: string
    warningContainer: string
    error: string
    errorOn: string
    errorContainer: string
}

function readPalette(mode: EffectiveAppearance): DesignPalette {
    const values: Record<string, string> = {}
    const expression = new RegExp(`--ds-${mode}-([a-z-]+):\\s*([^;]+);`, 'g')
    for (const match of foundationCss.matchAll(expression)) {
        values[match[1]] = match[2].trim()
    }

    const keys: Record<keyof DesignPalette, string> = {
        background: 'background',
        surface: 'surface',
        surfaceSecondary: 'surface-secondary',
        primary: 'primary',
        onPrimary: 'on-primary',
        primaryContainer: 'primary-container',
        onPrimaryContainer: 'on-primary-container',
        textPrimary: 'text-primary',
        textSecondary: 'text-secondary',
        borderSubtle: 'border-subtle',
        borderControl: 'border-control',
        focusRing: 'focus-ring',
        secondary: 'secondary',
        success: 'success',
        successOn: 'success-on',
        successContainer: 'success-container',
        info: 'info',
        infoOn: 'info-on',
        infoContainer: 'info-container',
        warning: 'warning',
        warningOn: 'warning-on',
        warningContainer: 'warning-container',
        error: 'error',
        errorOn: 'error-on',
        errorContainer: 'error-container',
    }

    return Object.fromEntries(Object.entries(keys).map(([property, token]) => {
        const value = values[token]
        if (!value) throw new Error(`Missing ${mode} design token: ${token}`)
        return [property, value]
    })) as DesignPalette
}

export const designPalettes: Record<EffectiveAppearance, DesignPalette> = {
    light: readPalette('light'),
    dark: readPalette('dark'),
}

export const designGeometry = {
    spacingPx: [4, 8, 12, 16, 20, 24, 32, 40, 48, 64],
    radiusPx: {control: 8, card: 12, dialog: 16},
    motionMs: {fast: 150, normal: 200, slow: 250},
} as const
