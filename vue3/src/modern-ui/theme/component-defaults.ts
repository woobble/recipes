export const modernComponentDefaults = {
    // Vuetify's `lg` radius is 8 px (the root radius is 4 px).
    VBtn: {rounded: 'lg'},
    // Cards use a named class so their default can be 12 px without changing
    // explicitly rounded or square cards supplied by upstream callers.
    VCard: {rounded: 'modern-card', elevation: 0},
    // Keep card metadata readable instead of relying on Vuetify's reduced
    // medium-emphasis opacity against the approved theme surfaces.
    VCardSubtitle: {opacity: 1},
    VTextField: {rounded: 'lg'},
    VTextarea: {rounded: 'lg'},
    VSelect: {rounded: 'lg'},
    VAutocomplete: {rounded: 'lg'},
    VCombobox: {rounded: 'lg'},
    VCheckbox: {color: 'primary'},
    VRadio: {color: 'primary'},
    VSwitch: {color: 'primary'},
    VAlert: {rounded: 'lg'},
} as const
