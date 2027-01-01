import type {AppearanceMode, EffectiveAppearance} from './tokens'

export const DEVICE_SETTINGS_KEY = 'TANDOOR_DEVICE_SETTINGS'

export function resolveAppearanceMode(
    deviceAppearance: string | undefined,
    serverTheme: string | undefined,
    bootstrapTheme?: string,
): AppearanceMode {
    if (deviceAppearance === 'system') return 'system'

    const theme = serverTheme || (bootstrapTheme === 'dark' ? 'TANDOOR_DARK' : bootstrapTheme === 'light' ? 'TANDOOR' : undefined)
    if (theme === 'TANDOOR_DARK') return 'dark'
    if (theme === 'TANDOOR') return 'light'
    return 'system'
}

export function resolveEffectiveAppearance(
    mode: AppearanceMode,
    systemPrefersDark: boolean,
    isPrintMode = false,
): EffectiveAppearance {
    if (isPrintMode) return 'light'
    if (mode === 'system') return systemPrefersDark ? 'dark' : 'light'
    return mode
}

export function readSystemPrefersDark(): boolean {
    try {
        return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch {
        return false
    }
}

export function readDeviceAppearance(storage?: Pick<Storage, 'getItem'>): 'system' | undefined {
    try {
        const browserStorage = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined)
        const value = browserStorage?.getItem(DEVICE_SETTINGS_KEY)
        if (!value) return undefined
        const settings = JSON.parse(value) as {appearance?: unknown}
        return settings.appearance === 'system' ? 'system' : undefined
    } catch {
        return undefined
    }
}
