<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { CreationType, defaultWorkLanguage, Works } from '@/creation/const'
import { AppList } from '@/app/const'
import { useI18n } from '@/i18n'

const { t } = useI18n()
const coverFiles = new Set(Object.keys(import.meta.glob('/public/assets/creation/*-title.png')))
const creationTypes = Object.entries(CreationType)
const selectedType = ref(creationTypes[0]?.[0])
const selectedCategory = computed(() => selectedType.value ? CreationType[selectedType.value] : undefined)
const latestWork = computed(() => Works
  .filter(work => work.type === selectedType.value)
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0])
const coverUrl = computed(() => {
  if (!latestWork.value) return

  const url = `/assets/creation/${latestWork.value.cid}-title.png`
  return coverFiles.has(`/public${url}`) ? url : undefined
})

// 定义背景图片列表
const backgroundImages = [
  '/assets/intro-bg.jpg',
  '/assets/intro-bg1.jpg',
  '/assets/intro-bg2.jpg'
]

// 当前背景图片索引
const currentImageIndex = ref(0)

// 定时器逻辑
onMounted(() => {
  const interval = setInterval(() => {
    currentImageIndex.value = (currentImageIndex.value + 1) % backgroundImages.length
  }, 10 * 1000)

  // 清除定时器
  onUnmounted(() => {
    clearInterval(interval)
  })
})
</script>

<template>
  <div
    id="intro"
    class="flex flex-col items-center justify-center gap-4 h-80 md:h-120 w-full bg-cover bg-center "
    :style="{ backgroundImage: `url(${backgroundImages[currentImageIndex]})` }">
    <img src="/assets/logo.png">
    <div class="text-white my-1" lang="en">To be is to do.</div>
  </div>

  <div class="grid grid-cols-1 items-start gap-4 p-4 md:grid-cols-[minmax(0,2fr)_minmax(15rem,1fr)]">
    <UCard variant="subtle">
      <template #header>
        <UButton icon="i-mdi-lightbulb-on-outline" to="/creation" variant="link">
          {{ t('creations') }}
        </UButton>
      </template>
      <div class="flex items-center justify-center gap-4" role="group" :aria-label="t('categories')">
        <UButton
          v-for="[value, type] in creationTypes"
          :key="value"
          type="button"
          :icon="type.icon"
          :color="type.color"
          :variant="selectedType === value ? 'solid' : 'outline'"
          :aria-label="t(type.labelKey)"
          :aria-pressed="selectedType === value"
          aria-controls="homepage-work-preview"
          :title="t(type.labelKey)"
          size="xl"
          @click="selectedType = value" />
      </div>

      <div id="homepage-work-preview" class="mt-4 h-72 sm:h-96" aria-live="polite">
        <ULink
          v-if="latestWork"
          :to="{ name: 'CreationDetail', query: { id: latestWork.cid } }"
          :lang="latestWork.lang ?? defaultWorkLanguage"
          :style="coverUrl ? { backgroundImage: `url('${coverUrl}')` } : undefined"
          aria-labelledby="homepage-work-title"
          :aria-describedby="latestWork.desc ? 'homepage-work-desc' : undefined"
          class="group relative flex size-full overflow-hidden rounded-md border border-default bg-default bg-cover bg-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <div
            v-if="!coverUrl && selectedCategory"
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 flex items-center justify-center opacity-40"
            :style="{ color: `var(--ui-${selectedCategory.color})` }">
            <div class="grid w-max shrink-0 -rotate-12 gap-y-9 sm:gap-y-14">
              <div
                v-for="row in 4"
                :key="row"
                class="flex gap-11 even:translate-x-10 last:hidden sm:gap-16 sm:even:translate-x-13 sm:last:flex">
                <UIcon
                  v-for="column in 17"
                  :key="column"
                  :name="selectedCategory.icon"
                  class="size-9 shrink-0 sm:size-11" />
              </div>
            </div>
          </div>
          <div
            class="relative flex min-w-0 flex-1 flex-col items-center justify-center gap-3 px-6 py-4 text-center"
            :class="coverUrl ? 'bg-neutral-950/65 text-white' : 'bg-elevated/60 text-highlighted'">
            <h2
              id="homepage-work-title"
              class="line-clamp-3 max-w-2xl wrap-break-word text-2xl leading-snug font-semibold text-balance group-hover:underline sm:text-3xl">
              {{ latestWork.title }}
            </h2>
            <p
              v-if="latestWork.desc"
              id="homepage-work-desc"
              class="line-clamp-4 max-w-prose wrap-break-word text-sm text-pretty opacity-85 sm:text-base">
              {{ latestWork.desc }}
            </p>
          </div>
        </ULink>
        <p v-else class="grid size-full place-items-center rounded-md border border-default bg-default text-sm text-muted">
          {{ t('noCreations') }}
        </p>
      </div>
    </UCard>

    <aside class="grid min-w-0 gap-4">
      <UCard variant="subtle">
        <template #header>
          <UButton icon="i-mdi-people-group-outline" to="/app" variant="link">
            {{ t('members') }}
          </UButton>
        </template>
        <div class="flex flex-wrap items-center justify-center gap-4">
          <ULink to="/creation?author=yh">
            <UserAvatar user="yh" size="3xl" />
          </ULink>
          <ULink to="/creation?author=mm">
            <UserAvatar user="mm" size="3xl" />
          </ULink>
          <ULink to="/creation?author=gg">
            <UserAvatar user="gg" size="3xl" />
          </ULink>
        </div>
      </UCard>

      <UCard variant="subtle">
        <template #header>
          <UButton icon="i-mdi-app-badge-outline" to="/app" variant="link">
            {{ t('apps') }}
          </UButton>
        </template>
        <div v-if="AppList.length" class="flex items-center justify-center gap-4">
          <UButton
            v-for="(app, index) in AppList"
            :key="index"
            :icon="app.icon"
            :color="app.color"
            :to="app.path"
            :title="app.name"
            variant="outline"
            size="xl" />
        </div>
        <div v-else class="flex items-center justify-center">
          <span class="text-gray-400">{{ t('noApps') }}</span>
        </div>
      </UCard>
    </aside>
  </div>

  <footer>
    <div class="flex items-center justify-center gap-4">
      <USeparator type="solid" class="my-3 w-[80vw]" />
    </div>
    <div class="flex items-center justify-center gap-4 w-full">
      <UButton icon="i-mdi-email" to="mailto:j_clxy@hotmail.com" variant="link" color="info">
        {{ t('contact') }}
      </UButton>
      <UButton icon="i-mdi-shield-check" to="#" variant="link" color="info">
        {{ t('privacy') }}
      </UButton>
    </div>
    <div class="flex items-center justify-center gap-4 w-full text-sm">
      <p lang="en">Copyright &copy; Clxy Studio All Rights Reserved</p>
    </div>
  </footer>
</template>

<style scoped>
#intro {
  transition: background-image 1s ease-in-out;
}
</style>

<route lang="yaml">
name: Home
meta:
  title: Home
  titleKey: home
  icon: i-mdi-house-outline
  order: 1
</route>
