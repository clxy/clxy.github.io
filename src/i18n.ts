import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { Const } from '@/const'

export const languages = [
  { code: 'zh-CN', label: '简体中文' },
  { code: 'ja', label: '日本語' },
  { code: 'en', label: 'English' },
] as const

type Locale = typeof languages[number]['code']

const english = {
  home: 'Home',
  creations: 'Creations',
  apps: 'Apps',
  members: 'Members',
  details: 'Work details',
  language: 'Language',
  theme: 'Color theme',
  light: 'Light',
  dark: 'Dark',
  system: 'System',
  openMenu: 'Open navigation',
  closeMenu: 'Close navigation',
  categories: 'Creation categories',
  article: 'Articles',
  music: 'Music',
  painting: 'Paintings',
  game: 'Games',
  noCreations: 'No works in this category yet',
  noApps: 'No apps yet',
  contact: 'Contact us',
  privacy: 'Privacy policy',
  all: 'All',
  category: 'Category',
  author: 'Author',
  search: 'Search works',
  clearSearch: 'Clear search',
  title: 'Title',
  comments: 'Comments',
  published: 'Published',
  back: 'Back',
  workNotFound: 'Work not found',
  checkWorkLink: 'Check the link and try again.',
  unsupportedWork: 'This work format cannot be displayed.',
  markdownLoadFailed: 'Could not load this work.',
}

export type MessageKey = keyof typeof english

const messages: Record<Locale, Record<MessageKey, string>> = {
  en: english,
  'zh-CN': {
    home: '首页',
    creations: '创作',
    apps: '应用',
    members: '成员',
    details: '作品详情',
    language: '语言',
    theme: '外观',
    light: '浅色',
    dark: '深色',
    system: '跟随系统',
    openMenu: '打开导航',
    closeMenu: '关闭导航',
    categories: '创作分类',
    article: '文章',
    music: '音乐',
    painting: '绘画',
    game: '游戏',
    noCreations: '该分类暂无作品',
    noApps: '暂无应用',
    contact: '联系我们',
    privacy: '隐私权政策',
    all: '全部',
    category: '分类',
    author: '作者',
    search: '搜索',
    clearSearch: '清空搜索',
    title: '标题',
    comments: '评论',
    published: '发布日期',
    back: '返回',
    workNotFound: '啥？你瞅啥？！',
    checkWorkLink: '未找到对应的作品，请检查链接是否正确。',
    unsupportedWork: '暂时无法显示此格式的作品。',
    markdownLoadFailed: '无法加载此作品。',
  },
  ja: {
    home: 'ホーム',
    creations: '作品',
    apps: 'アプリ',
    members: 'メンバー',
    details: '作品詳細',
    language: '言語',
    theme: 'テーマ',
    light: 'ライト',
    dark: 'ダーク',
    system: 'システム設定に従う',
    openMenu: 'ナビゲーションを開く',
    closeMenu: 'ナビゲーションを閉じる',
    categories: '作品カテゴリ',
    article: '記事',
    music: '音楽',
    painting: '絵画',
    game: 'ゲーム',
    noCreations: 'このカテゴリにはまだ作品がありません',
    noApps: 'アプリはまだありません',
    contact: 'お問い合わせ',
    privacy: 'プライバシーポリシー',
    all: 'すべて',
    category: 'カテゴリ',
    author: '作者',
    search: '検索',
    clearSearch: '検索をクリア',
    title: 'タイトル',
    comments: 'コメント',
    published: '公開日',
    back: '戻る',
    workNotFound: '作品が見つかりません',
    checkWorkLink: 'リンクが正しいか確認してください。',
    unsupportedWork: 'この形式の作品は表示できません。',
    markdownLoadFailed: '作品を読み込めませんでした。',
  },
}

function matchLocale(tag: string): Locale | undefined {
  switch (tag.trim().toLowerCase().split(/[-_]/)[0]) {
    case 'zh': return 'zh-CN'
    case 'ja': return 'ja'
    case 'en': return 'en'
  }
}

const storedLocale = useLocalStorage(`${Const.APP_KEY}.locale`, '', { writeDefaults: false })
const browserLocale = [...navigator.languages, navigator.language].map(matchLocale).find(Boolean)
const locale = computed(() => matchLocale(storedLocale.value) ?? browserLocale ?? 'en')
const dateFormat = computed(() => new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeZone: 'UTC' }))

const t = (key: MessageKey) => messages[locale.value][key]

function setLocale(value: Locale) {
  storedLocale.value = value
}

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : dateFormat.value.format(date)
}

export function useI18n() {
  return { locale, setLocale, t, formatDate }
}
