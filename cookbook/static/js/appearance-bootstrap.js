(() => {
    const root = document.documentElement;
    const serverTheme = root.dataset.serverTheme;
    let mode = serverTheme === 'dark' || serverTheme === 'light' ? serverTheme : 'system';

    try {
        const stored = window.localStorage.getItem('TANDOOR_DEVICE_SETTINGS');
        const deviceSettings = stored ? JSON.parse(stored) : null;
        if (deviceSettings?.appearance === 'system') mode = 'system';
    } catch {
        // A blocked or malformed local preference must not prevent page startup.
    }

    let mediaQuery = null;
    try {
        if (mode === 'system' && typeof window.matchMedia === 'function') {
            mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        }
    } catch {
        mediaQuery = null;
    }

    const applyAppearance = () => {
        const appearance = mode === 'system' ? (mediaQuery?.matches ? 'dark' : 'light') : mode;
        root.dataset.appearance = appearance;
        root.style.colorScheme = appearance;
    };

    applyAppearance();
    if (!root.hasAttribute('data-appearance-managed') && mediaQuery) {
        if (mediaQuery.addEventListener) mediaQuery.addEventListener('change', applyAppearance);
        else mediaQuery.addListener(applyAppearance);
    }
})();
