import { useTranslation } from 'react-i18next'
import { PageTransition, Button } from '@/components'
import { useAppStore } from '@/stores/appStore'

/** MaintenanceScreen はメンテナンス画面を表示します */
export function MaintenanceScreen() {
  const { t } = useTranslation('auth')
  const message = useAppStore((s) => s.maintenanceMessage)
  const endTime = useAppStore((s) => s.maintenanceEndTime)
  const setScreen = useAppStore((s) => s.setScreen)

  // スプラッシュへ戻すと起動チェックが最初からやり直され、メンテナンス終了・強制更新・
  // サーバ不達の判定を一つの経路にまとめられる。
  const retry = () => setScreen('splash')

  return (
    <PageTransition>
      <div className="min-h-screen bg-op-bg-dark flex flex-col items-center justify-center gap-6 p-6 text-center">
        <div className="text-6xl">🔧</div>
        <h1 className="text-2xl font-bold text-op-primary">{t('maintenance.title')}</h1>
        <p className="text-op-text max-w-sm">
          {message ?? t('maintenance.defaultMessage')}
        </p>
        {endTime && (
          <p className="text-op-text/60 text-sm">
            {t('maintenance.estimatedEnd', { date: new Date(endTime).toLocaleString() })}
          </p>
        )}
        <Button onClick={retry} variant="secondary">
          {t('common:retry')}
        </Button>
      </div>
    </PageTransition>
  )
}
