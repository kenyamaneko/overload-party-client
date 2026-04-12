import { useTranslation } from 'react-i18next'
import { PageTransition, Button } from '@/components'
import { useAppStore } from '@/stores/appStore'

/** ForceUpdateScreen は強制アップデート画面を表示します */
export function ForceUpdateScreen() {
  const { t } = useTranslation('auth')
  const storeUrl = useAppStore((s) => s.storeUrl)

  function handleOpenStore() {
    if (storeUrl) {
      window.open(storeUrl, '_blank')
    }
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-op-bg-dark flex flex-col items-center justify-center gap-6 p-6 text-center">
        <div className="text-6xl">📦</div>
        <h1 className="text-2xl font-bold text-op-primary">{t('forceUpdate.title')}</h1>
        <p className="text-op-text max-w-sm">
          {t('forceUpdate.message')}
        </p>
        <Button onClick={handleOpenStore}>
          {t('forceUpdate.openStore')}
        </Button>
      </div>
    </PageTransition>
  )
}
