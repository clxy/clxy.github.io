<script setup lang="ts">
import { watchEffect } from 'vue'
import { en, ja, zh_cn } from '@nuxt/ui/locale'
import { useI18n } from '@/i18n'
import Header from './components/header.vue'

const { locale } = useI18n()
const uiLocales = { en, ja, 'zh-CN': zh_cn }

watchEffect(() => {
  document.documentElement.lang = locale.value
})
</script>

<template>
  <UApp :locale="uiLocales[locale]">
    <Header />
    <RouterView />
  </UApp>
</template>
