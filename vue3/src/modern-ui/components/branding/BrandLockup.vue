<template>
    <span class="modern-brand-lockup" aria-hidden="true" :data-brand-variant="darkBackground ? 'dark' : 'light'">
        <img :src="mark" alt="" class="modern-brand-lockup__mark">
        <span class="modern-brand-lockup__wordmark" :style="{color: wordmarkColor}">{{ applicationIdentity.wordmark }}</span>
    </span>
</template>

<script setup lang="ts">
import {computed} from 'vue'
import {useTheme} from 'vuetify'
import {applicationIdentity} from '@/modern-ui/branding/identity'

const props = defineProps<{backgroundColor?: string}>()
const theme = useTheme()
function backgroundLuminance(value?: string): number | undefined {
    if (!value) return undefined
    let channels: number[] | undefined
    const hex = value.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1]
    if (hex) {
        const expanded = hex.length === 3 ? [...hex].map(channel => channel + channel).join('') : hex
        channels = [0, 2, 4].map(index => parseInt(expanded.slice(index, index + 2), 16) / 255)
    } else {
        const rgb = value.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i)
        if (rgb) channels = [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])].map(channel => channel / 255)
    }
    if (!channels) return undefined
    const linear = channels.map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
}

const darkBackground = computed(() => {
    const luminance = backgroundLuminance(props.backgroundColor)
    return luminance === undefined ? theme.global.current.value.dark : luminance < 0.36
})
const mark = computed(() => darkBackground.value
    ? applicationIdentity.mark.dark
    : applicationIdentity.mark.light)
const wordmarkColor = computed(() => darkBackground.value ? 'var(--ds-dark-text-primary)' : 'var(--ds-light-text-primary)')
</script>

<style scoped>
.modern-brand-lockup {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
}

.modern-brand-lockup__mark {
    display: block;
    width: 32px;
    height: 32px;
    flex: 0 0 32px;
}

.modern-brand-lockup__wordmark {
    font-family: var(--modern-font-family);
    font-size: 22px;
    font-weight: 650;
    letter-spacing: -0.055em;
    line-height: 1.1;
    white-space: nowrap;
}
</style>
