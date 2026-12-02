<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import MarkdownViewer from '@/components/markdown-viewer.vue'
import { useI18n } from '@/i18n'
import { useRoute, useRouter, } from 'vue-router'
import { CreationType, defaultWorkLanguage, Works, } from './const'

const Comment = defineAsyncComponent(() => import('@/components/comment.vue'))
const { t, formatDate } = useI18n()

const route = useRoute()
const urlId = route.query.id?.toString()
console.log('route query id:', urlId)
const work = Works.find(work => work.cid === urlId)
const workLanguage = work?.lang ?? defaultWorkLanguage
if (!work && urlId !== '404') {
  const router = useRouter()
  router.replace({ query: { ...route.query, id: '404' } })
}

</script>

<template>
  <UContainer>

    <template v-if="!work">
      <UCard variant="subtle" color="error">
        <template #header>
          <div class="text-red-500 font-bold">{{ t('workNotFound') }}</div>
        </template>
        <div class="flex items-center justify-center gap-4">
          <span>{{ t('checkWorkLink') }}</span>
        </div>
      </UCard>
    </template>

    <template v-else>
      <UCard variant="subtle">
        <template #header>
          <div class="flex items-center gap-2">
            <UButton to="/creation">
              <UIcon name="i-mdi-arrow-back" />
              {{ t('back') }}
            </UButton>
            <span :lang="workLanguage" class="flex-1 text-center text-gray-500 text-sm ml-2">{{ work.desc }}</span>
            <span class="ml-auto text-sm text-gray-400">
              {{ t('author') }}
              <UserAvatar :user="work.author" />
            </span>
          </div>
        </template>

        <div class="flex items-center justify-center gap-4">
          <template v-if="work.ext === 'md'">
            <MarkdownViewer :filePath="`${work.cid}.md`" :content-lang="workLanguage" />
          </template>
          <template v-else-if="work.ext === 'html'">
            <iframe :src="`/assets/creation/${work.cid}.html`" :title="work.title" :lang="workLanguage" class="w-full h-96 border-0" />
          </template>
          <template v-else-if="['wav', 'm4a'].includes(work.ext)">
            <audio :src="`/assets/creation/${work.cid}.${work.ext}`" controls style="width: 100%;" />
          </template>
          <template v-else-if="work.type === 'painting'">
            <img :src="`/assets/creation/${work.cid}.${work.ext}`" :alt="work.title" :lang="workLanguage" class="max-w-full max-h-96" />
          </template>
          <template v-else>
            <span class="text-red-500">{{ t('unsupportedWork') }} {{ work.cid }}.{{ work.ext }}</span>
          </template>
        </div>

        <template #footer>
          <div class="flex items-center w-full">
            <UButton to="/creation">
              <UIcon name="i-mdi-arrow-back" />
              {{ t('back') }}
            </UButton>

            <span class="flex-1 inline-flex items-center justify-center gap-1 text-gray-500 text-sm ml-2">
              <UIcon :name="CreationType[work.type]?.icon" :color="CreationType[work.type]?.color" class="w-5 h-5" />
              <span :lang="workLanguage">{{ work.title }}</span>
            </span>

            <span class="ml-auto text-sm text-gray-400">
              {{ t('published') }} <time :datetime="work.createdAt">{{ formatDate(work.createdAt) }}</time>
            </span>
          </div>
        </template>
      </UCard>
    </template>
    <div class="mt-8">
      <Comment />
    </div>
  </UContainer>
</template>
  # icon: i-mdi-aspect-ratio

<style scoped></style>

<route lang="yaml">
name: CreationDetail
meta:
  title: Detail
  titleKey: details
  icon: i-mdi-auto-fix
  order: 2
</route>
