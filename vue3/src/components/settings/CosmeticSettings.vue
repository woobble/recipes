<template>
    <v-form>
        <p class="text-h6">{{ $t('Cosmetic') }}</p>
        <v-divider class="mb-3"></v-divider>

        <language-select></language-select>

        <v-label>{{$t('Nav_Color')}}</v-label>
        <v-color-picker v-model="useUserPreferenceStore().userSettings.navBgColor" mode="hex" :modes="['hex']" show-swatches :swatches="[['#ddbf86'],['#b98766'],['#b55e4f'],['#82aa8b'],['#385f84']]"></v-color-picker>

        <v-radio-group v-model="appearanceSelection" :label="translatedLabel('Theme')" class="mt-4" name="appearance-mode" inline>
            <v-radio :label="translatedLabel('Light')" value="light"></v-radio>
            <v-radio :label="translatedLabel('Dark')" value="dark"></v-radio>
            <v-radio :label="translatedLabel('System')" value="system"></v-radio>
        </v-radio-group>

        <v-checkbox :label="$t('Show_Logo')" :hint="$t('Show_Logo_Help')" persistent-hint v-model="useUserPreferenceStore().userSettings.navShowLogo"></v-checkbox>
        <v-checkbox :label="$t('Sticky_Nav')" :hint="$t('Sticky_Nav_Help')" persistent-hint v-model="useUserPreferenceStore().userSettings.navSticky"></v-checkbox>

        <v-btn class="mt-3" color="success" @click="saveCosmeticSettings" prepend-icon="$save">{{$t('Save')}}</v-btn>

        <p class="text-h6 mt-3">{{ $t('Preferences') }}</p>
        <v-divider class="mb-3"></v-divider>

        <v-text-field v-model="useUserPreferenceStore().userSettings.defaultUnit" :label="$t('Default_Unit')"></v-text-field>
        <v-number-input v-model="useUserPreferenceStore().userSettings.ingredientDecimals" :label="$t('Decimals')" :step="1" :min="0" :max="4"></v-number-input>

<!--        <v-select-->
<!--            :label="$t('DefaultPage')"-->
<!--            v-model="useUserPreferenceStore().userSettings.defaultPage"-->
<!--            :items="availableDefaultPages"-->
<!--            item-title="label"-->
<!--            item-value="page"-->
<!--        ></v-select>-->

        <v-checkbox :label="$t('Use_Fractions')" :hint="$t('Use_Fractions_Help')" persistent-hint v-model="useUserPreferenceStore().userSettings.useFractions"></v-checkbox>
        <v-checkbox :label="$t('Comments_setting')" v-model="useUserPreferenceStore().userSettings.comments"></v-checkbox>
        <v-checkbox :label="$t('left_handed')" :hint="$t('left_handed_help')" persistent-hint v-model="useUserPreferenceStore().userSettings.leftHanded"></v-checkbox>
        <v-checkbox :label="$t('show_step_ingredients_setting')" :hint="$t('show_step_ingredients_setting_help')" persistent-hint v-model="useUserPreferenceStore().userSettings.showStepIngredients"></v-checkbox>
        <v-btn class="mt-3" color="success" @click="useUserPreferenceStore().updateUserSettings()" prepend-icon="$save">{{$t('Save')}}</v-btn>
    </v-form>
</template>


<script setup lang="ts">


import {ref, watch} from "vue";
import {useI18n} from "vue-i18n";
import {useUserPreferenceStore} from "@/stores/UserPreferenceStore";
import LanguageSelect from "@/components/inputs/LanguageSelect.vue";
import type {AppearanceMode} from "@/modern-ui/theme/tokens";

const {t} = useI18n()
const preferenceStore = useUserPreferenceStore()
const appearanceSelection = ref<AppearanceMode>(preferenceStore.appearanceMode)
watch(() => preferenceStore.appearanceMode, mode => {
    appearanceSelection.value = mode
})

const availableDefaultPages = ref([
    {page: 'SEARCH', label: t('Search')},
    {page: 'SHOPPING', label: t('Shopping_list')},
    {page: 'PLAN', label: t('Meal_Plan')},
    {page: 'BOOKS', label: t('Books')},
])

/** Use the upstream translation where present and keep labels available when a locale is still blank. */
const translatedLabel = (key: string) => t(key) || key

async function saveCosmeticSettings() {
    const selected = appearanceSelection.value
    const saved = await preferenceStore.saveAppearance(selected)
    if (!saved) {
        appearanceSelection.value = preferenceStore.appearanceMode
        return
    }
    if (selected === 'system') await preferenceStore.updateUserSettings()
}

</script>

<style scoped>

</style>
