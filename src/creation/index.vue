<script setup lang="ts">
import { ref, computed, h, resolveComponent, watch, defineAsyncComponent } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from '@/i18n'
import { authors, CreationType, defaultWorkLanguage, Works, type Option, type Work } from './const'

import type { TableColumn } from '@nuxt/ui'

const route = useRoute()
const router = useRouter()
const { t, formatDate } = useI18n()

// 过滤条件
const filter = ref({
  type: route.query.type?.toString() || 'all',
  author: route.query.author?.toString() || 'all',
  keyword: route.query.keyword?.toString() || ''
})
watch(filter, val => {
  router.replace({
    query: {
      ...route.query,
      type: val.type === 'all' ? undefined : val.type,
      author: val.author === 'all' ? undefined : val.author,
      keyword: val.keyword || undefined,
    }
  })
}, { deep: true })

const typeOptions = computed<Option[]>(() => [
  { label: t('all'), value: 'all', icon: 'i-mdi-view-dashboard' },
  ...Object.entries(CreationType).map(([value, item]) => ({ label: t(item.labelKey), value, icon: item.icon })),
])
const authorOptions = computed<Option[]>(() => [
  { label: t('all'), value: 'all', icon: 'i-mdi-people-group-outline' },
  ...authors.map(author => ({ label: author, value: author, avatar: { src: `/assets/${author}.png` } })),
])
const typeIcon = computed(() => typeOptions.value.find(o => o.value === filter.value.type)?.icon)
const authorOption = computed(() => authorOptions.value.find(o => o.value === filter.value.author))


// 检索结果
const data = computed(() =>
  Works
    .filter(work =>
      (filter.value.type === 'all' || work.type === filter.value.type)
      && (filter.value.author === 'all' || work.author.includes(filter.value.author))
      && (work.title.includes(filter.value.keyword) || work.desc.includes(filter.value.keyword))
    )
    .map((work) => {
      const cType = CreationType[work.type]
      return {
        ...work,
        icon: cType?.icon || '',
        color: cType?.color || 'primary'
      } as WorkColumn
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
)

interface WorkColumn extends Work {
  icon: string
  color: string
}

const UAvatar = resolveComponent('UserAvatar')
const UButton = resolveComponent('UButton')
const UIcon = resolveComponent('UIcon')
const Comment = defineAsyncComponent(() => import('@/components/comment.vue'))
const createColumnHeader = (icon: string, label: string) => h(
  'div',
  { class: 'flex items-center justify-center gap-1' },
  [h(UIcon, { name: icon, class: 'w-5 h-5', 'aria-hidden': 'true' }), h('span', { class: 'sr-only' }, label)]
)

const columns: TableColumn<WorkColumn>[] = [
  {
    header: '#',
    cell: ({ row }) => `${(row.index + 1)}`,
    meta: {
      class: {
        td: 'w-10 whitespace-normal',
      },
    },
  },
  {
    accessorKey: 'title',
    header: () => t('title'),
    cell: ({ row }) => {
      // console.log(JSON.stringify(row))
      const icon = row.original.icon
      return h(
        UButton,
        {
          icon: icon,
          color: row.original.color,
          variant: 'ghost',
          size: 'xl',
          to: `/creation/detail?id=${row.original.cid}`,
          lang: row.original.lang ?? defaultWorkLanguage,
        },
        () => `${row.getValue('title')}`
      )
    }
  },
  {
    accessorKey: 'comment',
    header: () => createColumnHeader('i-mdi-comment-multiple', t('comments')),
    meta: {
      class: {
        th: 'w-10 text-center',
        td: 'text-center',
      },
    },
    cell: ({ row }) => h(
      Comment,
      {
        id: row.original.cid,
        url: `/creation/detail?id=${row.original.cid}`,
        showCount: true
      }
    )
  },
  {
    accessorKey: 'author',
    header: () => createColumnHeader('i-mdi-account', t('author')),
    meta: {
      class: {
        th: 'w-10 text-center',
        td: 'text-center',
      },
    },
    cell: ({ row }) => h(
      UAvatar,
      { user: row.original.author, },
      () => ''
    )
  },
  {
    accessorKey: 'createdAt',
    header: () => createColumnHeader('i-mdi-calendar-clock', t('published')),
    meta: {
      class: {
        th: 'w-20 text-center',
        td: 'text-center',
      },
    },
    cell: ({ row }) => h('time', { datetime: row.original.createdAt }, formatDate(row.original.createdAt)),
  },
]

</script>

<template>
  <UContainer>
    <div>&nbsp;</div>

    <UCard variant="subtle">
      <!--
      <template #header>
        <div class="text-left flex items-center gap-2">
          <UIcon name="i-mdi-magnify" />
        </div>
      </template>
-->
      <div class="flex items-center justify-center gap-4">
        <USelect v-model="filter.author" :items="authorOptions" :aria-label="t('author')" class="w-48"
          :avatar="authorOption?.avatar" :icon="authorOption?.icon" />
        <USelect v-model="filter.type" :items="typeOptions" :aria-label="t('category')" class="w-48" :icon="typeIcon" />
        <UInput v-model="filter.keyword" :placeholder="t('search')" :aria-label="t('search')">
          <template v-if="filter.keyword?.length" #trailing>
            <UButton
              color="neutral"
              variant="link"
              size="sm"
              icon="i-lucide-circle-x"
              :aria-label="t('clearSearch')"
              @click="filter.keyword = ''" />
          </template>
        </UInput>
        <!-- <UFormField label="Type">
          <USelect v-model="value" :items="items" class="w-48" :icon="icon" />
        </UFormField> -->
      </div>
      <!-- <template #footer>
      </template> -->
    </UCard>
    <UCard variant="subtle" class="mt-4">
      <UTable sticky :data="data" class="flex" :columns="columns" />
    </UCard>
  </UContainer>
</template>

<style scoped></style>

<route lang="yaml">
name: Creation
meta:
  title: Creation
  titleKey: creations
  icon: i-mdi-lightbulb-on-outline
  order: 2
</route>
