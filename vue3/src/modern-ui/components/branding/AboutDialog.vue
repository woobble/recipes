<template>
    <v-dialog v-model="dialog" max-width="680" aria-labelledby="tandoor-about-title">
        <v-card>
            <v-card-title id="tandoor-about-title" tag="h2" class="d-flex align-center ga-3">
                <BrandLockup></BrandLockup>
                <span class="text-body-2 modern-about-subtitle">{{ t('AboutAndLegal') }}</span>
            </v-card-title>
            <v-card-text>
                <p>{{ t('UnofficialForkNotice') }}</p>
                <p class="mt-3">{{ t('TandoorUpstreamAttribution') }}</p>

                <dl class="modern-about-details mt-5">
                    <div>
                        <dt>{{ t('UpstreamVersion') }}</dt>
                        <dd>{{ buildProvenance.upstreamVersion || t('VersionNotReported') }}</dd>
                    </div>
                    <div>
                        <dt>{{ t('ForkSourceRevision') }}</dt>
                        <dd v-if="buildProvenance.verified">
                            <a :href="buildProvenance.sourceUrl" target="_blank" rel="noopener noreferrer">
                                <code>{{ buildProvenance.revision }}</code>
                            </a>
                            <span class="d-block text-caption modern-about-build-id">{{ buildProvenance.buildIdentifier }}</span>
                        </dd>
                        <dd v-else>{{ t('UnverifiedLocalBuild') }}</dd>
                    </div>
                    <div v-if="buildProvenance.sourceDate">
                        <dt>{{ t('SourceRevisionDate') }}</dt>
                        <dd><time :datetime="buildProvenance.sourceDate">{{ buildProvenance.sourceDate }}</time></dd>
                    </div>
                    <div>
                        <dt>{{ t('UpstreamRepository') }}</dt>
                        <dd><a :href="applicationIdentity.upstreamRepository" target="_blank" rel="noopener noreferrer">Tandoor Recipes</a></dd>
                    </div>
                    <div>
                        <dt>{{ t('ForkRepository') }}</dt>
                        <dd><a :href="applicationIdentity.forkRepository" target="_blank" rel="noopener noreferrer">woobble/recipes</a></dd>
                    </div>
                    <div>
                        <dt>{{ t('License') }}</dt>
                        <dd>
                            <a v-if="buildProvenance.licenseUrl" :href="buildProvenance.licenseUrl" target="_blank" rel="noopener noreferrer">{{ t('LicenseNotice') }}</a>
                            <a v-else :href="`${applicationIdentity.forkRepository}/blob/main/LICENSE.md`" target="_blank" rel="noopener noreferrer">{{ t('LicenseNotice') }}</a>
                        </dd>
                    </div>
                </dl>

                <p class="text-body-2 mt-5">{{ t('NoWarrantyNotice') }}</p>
                <p class="text-body-2 mt-3">{{ t('ThirdPartyNoticesRemain') }}</p>
            </v-card-text>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn variant="text" @click="dialog = false">{{ t('Close') }}</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script setup lang="ts">
import {useI18n} from 'vue-i18n'
import {applicationIdentity} from '@/modern-ui/branding/identity'
import {buildProvenance} from '@/modern-ui/branding/build-provenance'
import BrandLockup from '@/modern-ui/components/branding/BrandLockup.vue'

const {t} = useI18n()
const dialog = defineModel<boolean>({default: false})
</script>

<style scoped>
.modern-about-details {
    display: grid;
    gap: 12px;
}

.modern-about-subtitle,
.modern-about-build-id {
    color: var(--modern-text-secondary);
}

.modern-about-details > div {
    display: grid;
    grid-template-columns: minmax(150px, 0.8fr) minmax(0, 1.5fr);
    gap: 12px;
}

.modern-about-details dt {
    color: var(--modern-text-secondary);
}

.modern-about-details dd {
    min-width: 0;
    margin: 0;
    overflow-wrap: anywhere;
}

@media (max-width: 480px) {
    .modern-about-details > div {
        grid-template-columns: 1fr;
        gap: 2px;
    }
}
</style>
