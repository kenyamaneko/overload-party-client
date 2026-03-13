import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { useSettingsStore } from '@/stores/settingsStore'

// -- Japanese --
import jaCommon from './locales/ja/common.json'
import jaAuth from './locales/ja/auth.json'
import jaNavigation from './locales/ja/navigation.json'
import jaHome from './locales/ja/home.json'
import jaBattle from './locales/ja/battle.json'
import jaCard from './locales/ja/card.json'
import jaMatchmaking from './locales/ja/matchmaking.json'
import jaResult from './locales/ja/result.json'
import jaShop from './locales/ja/shop.json'
import jaSettings from './locales/ja/settings.json'
import jaScenario from './locales/ja/scenario.json'

// -- English --
import enCommon from './locales/en/common.json'
import enAuth from './locales/en/auth.json'
import enNavigation from './locales/en/navigation.json'
import enHome from './locales/en/home.json'
import enBattle from './locales/en/battle.json'
import enCard from './locales/en/card.json'
import enMatchmaking from './locales/en/matchmaking.json'
import enResult from './locales/en/result.json'
import enShop from './locales/en/shop.json'
import enSettings from './locales/en/settings.json'
import enScenario from './locales/en/scenario.json'

i18n.use(initReactI18next).init({
  resources: {
    ja: {
      common: jaCommon,
      auth: jaAuth,
      navigation: jaNavigation,
      home: jaHome,
      battle: jaBattle,
      card: jaCard,
      matchmaking: jaMatchmaking,
      result: jaResult,
      shop: jaShop,
      settings: jaSettings,
      scenario: jaScenario,
    },
    en: {
      common: enCommon,
      auth: enAuth,
      navigation: enNavigation,
      home: enHome,
      battle: enBattle,
      card: enCard,
      matchmaking: enMatchmaking,
      result: enResult,
      shop: enShop,
      settings: enSettings,
      scenario: enScenario,
    },
  },
  // lng はライブラリ初期化用。ユーザー設定のデフォルトではなく、
  // fetchSettings 完了後に subscribe 経由でサーバーの値に切り替わる。
  lng: 'ja',
  fallbackLng: 'ja',
  defaultNS: 'common',
  interpolation: {
    escapeValue: false,
  },
})

// Sync language changes from settingsStore → i18next
useSettingsStore.subscribe((state) => {
  if (i18n.language !== state.language) {
    i18n.changeLanguage(state.language)
  }
})

export default i18n
