<template>
    <v-app>
        <v-app-bar color="surface" class="modern-shell-app-bar" flat density="comfortable" v-if="!useUserPreferenceStore().isAuthenticated && !useUserPreferenceStore().isPrintMode">
            <a href="https://tandoor.dev" class="ms-2" aria-label="Tandoor upstream project">
                <tandoor-brand></tandoor-brand>
            </a>
            <span class="modern-fork-label">{{ $t('UnofficialForkLabel') }}</span>
        </v-app-bar>
        <v-app-bar :color="useUserPreferenceStore().activeSpace.navBgColor ? useUserPreferenceStore().activeSpace.navBgColor : useUserPreferenceStore().userSettings.navBgColor"
                   class="modern-shell-app-bar"
                   flat density="comfortable" v-if="useUserPreferenceStore().isAuthenticated && !useUserPreferenceStore().isPrintMode"
                   :absolute="!useUserPreferenceStore().userSettings.navSticky"
                   :scroll-behavior="useUserPreferenceStore().userSettings.navSticky ? 'elevate' : ''">
            <router-link :to="{ name: 'StartPage', params: {} }" aria-label="Tandoor home">
                <tandoor-brand v-if="useUserPreferenceStore().userSettings.navShowLogo && !useUserPreferenceStore().activeSpace.navLogo"
                               :background-color="useUserPreferenceStore().activeSpace.navBgColor || useUserPreferenceStore().userSettings.navBgColor"
                               class="ms-2"></tandoor-brand>
                <v-img :src="useUserPreferenceStore().activeSpace.navLogo.preview" width="140px" class="ms-2"
                       alt="Custom space logo"
                       v-if="useUserPreferenceStore().userSettings.navShowLogo && useUserPreferenceStore().activeSpace.navLogo != undefined"></v-img>
            </router-link>

            <v-spacer></v-spacer>
            <global-search-dialog></global-search-dialog>
            <v-btn icon="$add" class="d-print-none" data-tour="nav-add">
                <v-icon icon="$add" class="fa-fw"></v-icon>
                <v-menu activator="parent">
                    <v-list>
                        <v-list-item prepend-icon="$add" :to="{ name: 'ModelEditPage', params: {model: 'recipe'} }" data-tour="nav-add-create-recipe">{{ $t('Create Recipe') }}</v-list-item>
                        <v-list-item prepend-icon="fa-solid fa-globe" :to="{ name: 'RecipeImportPage', params: {} }">{{ $t('Import Recipe') }}</v-list-item>
                    </v-list>
                </v-menu>
            </v-btn>

            <v-avatar color="primary" class="me-2 cursor-pointer d-print-none">{{ useUserPreferenceStore().userSettings.user.displayName.charAt(0) }}
                <v-menu activator="parent">

                    <v-list density="compact">
                        <menu-user-info></menu-user-info>
                        <v-divider></v-divider>

                        <component :is="item.component" :="item" :key="item.title" v-for="item in useNavigation().getUserNavigation()"></component>
                        <v-list-item prepend-icon="fa-solid fa-circle-info" :title="$t('AboutAndLegal')" @click="aboutDialogOpen = true"></v-list-item>
                        <v-list-item prepend-icon="fa-solid fa-arrow-right-from-bracket" @click="logout()">{{ $t('Logout') }}</v-list-item>
                    </v-list>
                </v-menu>
            </v-avatar>

        </v-app-bar>
        <v-app-bar color="info"
                   v-if="useUserPreferenceStore().isAuthenticated && useUserPreferenceStore().activeSpace.maxRecipes == 10 && useUserPreferenceStore().serverSettings.hosted">
            <p class="text-center w-100">
                {{ $t('HostedFreeVersion') }}
                <v-btn color="success" size="small" variant="flat" :to="{name: 'EnterpriseSettingsBillingSubscription'}">{{ $t('UpgradeNow') }}</v-btn>
            </p>
        </v-app-bar>
        <v-app-bar color="warning" v-if="useUserPreferenceStore().isAuthenticated && isSpaceAboveLimit(useUserPreferenceStore().activeSpace)">
            <p class="text-center w-100">
                {{ $t('SpaceLimitExceeded') }}
                <v-btn color="success" size="small" variant="flat" :to="{name: 'SpaceSettings'}">{{ $t('SpaceSettings') }}</v-btn>
            </p>
        </v-app-bar>

        <v-app-bar color="info" density="compact"
                   v-if="useUserPreferenceStore().isAuthenticated && useUserPreferenceStore().activeSpace.message != '' && !useUserPreferenceStore().isPrintMode">
            <p class="text-center w-100">
                {{ useUserPreferenceStore().activeSpace.message }}
            </p>
        </v-app-bar>

        <v-main>
            <router-view></router-view>
        </v-main>

        <!-- completely hide in print mode because setting d-print-node keeps layout -->
        <v-navigation-drawer v-if="lgAndUp && useUserPreferenceStore().isAuthenticated && !useUserPreferenceStore().isPrintMode">
            <v-list>
                <menu-user-info></menu-user-info>
                <v-divider></v-divider>
                <component :is="item.component" :="item" :key="item.title" v-for="item in useNavigation().getNavigationDrawer()"></component>

                <navigation-drawer-context-menu></navigation-drawer-context-menu>
            </v-list>

            <template #append>
                <v-list nav>
                    <v-list-item prepend-icon="fas fa-sliders" :title="$t('Settings')" :to="{ name: 'SettingsPage', params: {} }"></v-list-item>
                    <v-list-item prepend-icon="fa-solid fa-heart" link>
                        Tandoor {{ useUserPreferenceStore().serverSettings.version }}
                        <help-dialog></help-dialog>
                    </v-list-item>
                </v-list>
            </template>

        </v-navigation-drawer>

        <v-bottom-navigation grow v-if="useUserPreferenceStore().isAuthenticated && !lgAndUp && !useUserPreferenceStore().isPrintMode">
            <v-btn value="recent" :to="{ name: 'StartPage', params: {} }">
                <v-icon icon="fa-fw fas fa-book "/>
            </v-btn>

            <v-btn value="favorites" to="/mealplan">
                <v-icon icon="fa-fw fas fa-calendar-alt"></v-icon>
            </v-btn>

            <v-btn value="nearby" to="/shopping">
                <v-icon icon="fa-fw fas fa-shopping-cart"></v-icon>
            </v-btn>

            <v-btn value="nearby">
                <v-icon icon="fa-fw fas fa-bars"></v-icon>
                <v-bottom-sheet activator="parent" close-on-content-click>
                    <v-list nav>
                        <menu-user-info></menu-user-info>
                        <component :is="item.component" :="item" :key="item.title" v-for="item in useNavigation().getBottomNavigation()"></component>
                    </v-list>
                </v-bottom-sheet>
            </v-btn>
        </v-bottom-navigation>

        <about-dialog v-model="aboutDialogOpen"></about-dialog>

        <v-snackbar-queued
            :vertical="true"
            location="top center"
        ></v-snackbar-queued>

    </v-app>

</template>

<script lang="ts" setup>
import GlobalSearchDialog from "@/components/inputs/GlobalSearchDialog.vue"

import {useDisplay, useLocale} from "vuetify"
import {toVuetifyLocale} from "@/vuetify"
import VSnackbarQueued from "@/components/display/VSnackbarQueued.vue";
import {useUserPreferenceStore} from "@/stores/UserPreferenceStore";
import NavigationDrawerContextMenu from "@/components/display/NavigationDrawerContextMenu.vue";
import {nextTick, onMounted, ref} from "vue";
import {isSpaceAboveLimit} from "@/utils/logic_utils";
import {useTitle} from "@vueuse/core";
import HelpDialog from "@/components/dialogs/HelpDialog.vue";
import {useNavigation} from "@/composables/useNavigation.ts";
import {useRouter} from "vue-router";
import {useI18n} from "vue-i18n";
import MenuUserInfo from "@/components/display/MenuUserInfo.vue";
import {AuthenticationCurrentSessionApi} from "@/authapi";
import TandoorBrand from "@/modern-ui/components/branding/BrandLockup.vue";
import AboutDialog from "@/modern-ui/components/branding/AboutDialog.vue";
import {applicationIdentity} from "@/modern-ui/branding/identity";

const {lgAndUp} = useDisplay()
const {t} = useI18n()

const title = useTitle()
const router = useRouter()
const aboutDialogOpen = ref(false)

onMounted(() => {
    init()
})

function init() {
    useUserPreferenceStore().init().then(() => {
        if (useUserPreferenceStore().activeSpace.spaceSetupCompleted != undefined && useUserPreferenceStore().isAuthenticated && !useUserPreferenceStore().activeSpace.spaceSetupCompleted) {
            router.push({name: 'WelcomePage'})
        } else if (router.currentRoute.value.name == 'LoginPage' && useUserPreferenceStore().isAuthenticated) {
            router.push({name: 'StartPage'})
        }
    })


    const {current} = useLocale()
    let locale = document.querySelector('html')!.getAttribute('lang')
    if (locale != null) {
        current.value = toVuetifyLocale(locale.toLowerCase())
    }
}

/**
 * global title update handler, might be overridden by page specific handlers
 */
router.afterEach((to, from) => {
    if (to.name == 'StartPage' && useUserPreferenceStore().initCompleted && useUserPreferenceStore().isAuthenticated && !useUserPreferenceStore().activeSpace.spaceSetupCompleted != undefined && !useUserPreferenceStore().activeSpace.spaceSetupCompleted && useUserPreferenceStore().activeSpace.createdBy.id! == useUserPreferenceStore().userSettings.user.id!) {
        router.push({name: 'WelcomePage'})
    } else if (to.name == 'StartPage' &&
        useUserPreferenceStore().initCompleted &&
        useUserPreferenceStore().activeSpace.spaceSetupCompleted &&
        !useUserPreferenceStore().activeSpace.householdSetupCompleted != undefined &&
        !useUserPreferenceStore().activeSpace.householdSetupCompleted &&
        useUserPreferenceStore().activeSpace.createdBy.id! == useUserPreferenceStore().userSettings.user.id! &&
        useUserPreferenceStore().activeUserSpace?.household == undefined) {
        router.push({name: 'HouseholdPage'})
    } else if (to.name == 'LoginPage' && useUserPreferenceStore().initCompleted && useUserPreferenceStore().isAuthenticated) {
        router.push({name: 'StartPage'})
    }

    if (from.fullPath.startsWith('/account/') && !to.fullPath.startsWith('/account/')) {
        init()
    }

    nextTick(() => {
        if (to.meta.title) {
            title.value = `${t(to.meta.title)} | ${applicationIdentity.displayName}`
        } else {
            title.value = applicationIdentity.displayName
        }
    })
})

function logout() {
    let authenticationCurrentSessionApi = new AuthenticationCurrentSessionApi()

    authenticationCurrentSessionApi.allauthClientV1AuthSessionDelete({client: "browser"}).then(r => {
    }).catch(err => {

    }).finally(() => {
        useUserPreferenceStore().isAuthenticated = false
        router.push({name: 'LoginPage'})
    })
}

</script>

<style>

.modern-shell-app-bar {
    border-bottom: 1px solid var(--modern-border-subtle);
}

.modern-shell-app-bar > a {
    color: inherit;
    text-decoration: none;
}

.modern-fork-label {
    max-width: 150px;
    margin-inline-start: 8px;
    color: var(--modern-text-secondary);
    font-size: 11px;
    line-height: 1.2;
}

.v-theme--dark {

    a:not([class]) {
        color: var(--modern-primary);
        text-decoration: none;
        background-color: transparent
    }

    a:hover {
        color: var(--modern-text-primary);
        text-decoration: none
    }

    a:not([href]):not([tabindex]), a:not([href]):not([tabindex]):focus, a:not([href]):not([tabindex]):hover {
        color: inherit;
        text-decoration: none
    }

    a:not([href]):not([tabindex]):focus {
        outline: 0
    }

    /* Meal-Plan */

    .cv-header {
        background-color: var(--modern-surface-secondary) !important;
    }

    .cv-weeknumber, .cv-header-day {
        background-color: var(--modern-surface-secondary) !important;
        color: var(--modern-text-primary) !important;
    }

    .cv-weeknumber span {
        color: var(--modern-text-primary) !important;
    }

    .cv-day.past {
        background-color: var(--modern-surface-secondary) !important;
    }

    .cv-day.today {
        background-color: color-mix(in srgb, var(--modern-primary) 16%, transparent) !important;
    }

    .cv-day.outsideOfMonth {
        background-color: var(--modern-background) !important;
    }

    .cv-item {
        background-color: var(--modern-surface-secondary) !important;
    }

    .d01 .cv-day-number {
        background-color: var(--modern-primary) !important;
        color: var(--modern-on-primary) !important;
    }

    .d01 .cv-fom-name {
        color: var(--modern-on-primary) !important;
    }

    /* mavon-editor link/image dialog */

    .add-image-link {
        background-color: var(--modern-surface) !important;
        color: var(--modern-text-primary) !important;
    }

    .add-image-link > i {
        color: var(--modern-text-secondary) !important;
    }

    .add-image-link .input-wrapper {
        border-color: var(--modern-border-subtle) !important;
    }

    .add-image-link .input-wrapper input {
        background-color: var(--modern-surface) !important;
        color: var(--modern-text-primary) !important;
    }

    .add-image-link .op-btn {
        color: var(--modern-text-primary) !important;
    }

    /* mavon-editor dark mode — container + toolbar */

    .v-note-wrapper {
        background-color: var(--modern-surface) !important;
        border-color: var(--modern-border-subtle) !important;
    }

    .v-note-wrapper .v-note-op {
        background-color: var(--modern-surface-secondary) !important;
        border-bottom-color: var(--modern-border-subtle) !important;
    }

    /* mavon-editor dark mode — toolbar icons */

    .v-note-wrapper .op-icon {
        color: var(--modern-text-secondary) !important;
    }

    .v-note-wrapper .op-icon:hover {
        color: var(--modern-text-primary) !important;
        background-color: color-mix(in srgb, var(--modern-text-primary) 10%, transparent) !important;
    }

    .v-note-wrapper .op-icon.selected {
        color: var(--modern-text-primary) !important;
        background-color: color-mix(in srgb, var(--modern-text-primary) 15%, transparent) !important;
    }

    .v-note-wrapper .op-icon-divider {
        border-left-color: var(--modern-border-subtle) !important;
    }

    /* mavon-editor dark mode — textarea and wrappers */

    .auto-textarea-input,
    .content-input-wrapper,
    .auto-textarea-wrapper {
        color: var(--modern-text-primary) !important;
        background-color: var(--modern-surface) !important;
    }

    .v-note-wrapper .v-show-content,
    .v-note-wrapper .v-show-content-html,
    .v-note-wrapper .v-note-read-model {
        background-color: var(--modern-surface) !important;
    }

    .v-note-wrapper .v-note-navigation-wrapper {
        background-color: color-mix(in srgb, var(--modern-surface) 98%, transparent) !important;
    }

    .v-note-wrapper .op-header.popup-dropdown {
        background-color: var(--modern-surface-secondary) !important;
        border-color: var(--modern-border-subtle) !important;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3) !important;
    }

    /* mavon-editor dark mode — preview panel */

    .v-note-wrapper .markdown-body {
        color: var(--modern-text-primary) !important;
    }

    .v-note-wrapper .markdown-body a {
        color: var(--modern-primary) !important;
    }

    .v-note-wrapper .markdown-body h1,
    .v-note-wrapper .markdown-body h2 {
        border-bottom-color: var(--modern-border-subtle) !important;
    }

    .v-note-wrapper .markdown-body h6 {
        color: var(--modern-text-secondary) !important;
    }

    .v-note-wrapper .markdown-body hr {
        background-color: var(--modern-border-subtle) !important;
    }

    .v-note-wrapper .markdown-body blockquote {
        color: var(--modern-text-secondary) !important;
        border-left-color: var(--modern-border-subtle) !important;
        background-color: color-mix(in srgb, var(--modern-text-primary) 5%, transparent) !important;
    }

    .v-note-wrapper .markdown-body table tr {
        background-color: var(--modern-surface) !important;
        border-top-color: var(--modern-border-subtle) !important;
    }

    .v-note-wrapper .markdown-body table tr:nth-child(2n) {
        background-color: var(--modern-surface-secondary) !important;
    }

    .v-note-wrapper .markdown-body table td,
    .v-note-wrapper .markdown-body table th {
        border-color: var(--modern-border-subtle) !important;
    }

    .v-note-wrapper .markdown-body code {
        background-color: color-mix(in srgb, var(--modern-text-primary) 10%, transparent) !important;
        color: var(--modern-text-primary) !important;
    }

    .v-note-wrapper .markdown-body .highlight pre,
    .v-note-wrapper .markdown-body pre {
        background-color: var(--modern-surface-secondary) !important;
        color: var(--modern-text-primary) !important;
    }

    .v-note-wrapper .markdown-body kbd {
        color: var(--modern-text-primary) !important;
        background-color: var(--modern-surface-secondary) !important;
        border-color: var(--modern-border-subtle) !important;
        box-shadow: inset 0 -1px 0 var(--modern-border-subtle) !important;
    }

    .v-note-wrapper .markdown-body img {
        background-color: transparent !important;
    }

    /* mavon-editor dark mode — dropdown menus */

    .v-note-wrapper .op-icon.dropdown-wrapper .dropdown-item {
        color: var(--modern-text-primary) !important;
        background-color: var(--modern-surface-secondary) !important;
    }

    .v-note-wrapper .op-icon.dropdown-wrapper .dropdown-item:hover {
        color: var(--modern-text-primary) !important;
        background-color: color-mix(in srgb, var(--modern-text-primary) 10%, var(--modern-surface-secondary)) !important;
    }

    /* mavon-editor dark mode — scrollbar */

    .v-note-wrapper .scroll-style::-webkit-scrollbar {
        background-color: var(--modern-surface-secondary) !important;
    }

    .v-note-wrapper .scroll-style::-webkit-scrollbar-thumb {
        background-color: var(--modern-border-subtle) !important;
    }

    /* markdown display (read-only view in StepView) */

    .markdown-body {
        color: var(--modern-text-primary) !important;
    }

    .markdown-body a {
        color: var(--modern-primary) !important;
    }

    .markdown-body blockquote {
        background: color-mix(in srgb, var(--modern-text-primary) 5%, transparent) !important;
        border-left-color: var(--modern-border-subtle) !important;
    }

    .markdown-body code {
        background-color: color-mix(in srgb, var(--modern-text-primary) 10%, transparent) !important;
        color: var(--modern-text-primary) !important;
    }
}

.v-theme--light {
    a:not([class]) {
        color: var(--modern-primary);
        text-decoration: none;
        background-color: transparent
    }

    a:hover {
        color: var(--modern-text-primary);
        text-decoration: none
    }

    a:not([href]):not([tabindex]), a:not([href]):not([tabindex]):focus, a:not([href]):not([tabindex]):hover {
        color: inherit;
        text-decoration: none
    }

    a:not([href]):not([tabindex]):focus {
        outline: 0
    }

}

/* Global Link Styles */
a {
    color: rgb(var(--v-theme-primary));
    text-decoration: none;
    background-color: transparent;
    transition: color 0.15s ease-in-out, opacity 0.15s ease-in-out;
}

a:hover {
    color: rgb(var(--v-theme-primary));
    text-decoration: underline;
    opacity: 0.85;
}

</style>
