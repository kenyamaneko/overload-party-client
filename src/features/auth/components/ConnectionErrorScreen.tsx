import { useTranslation } from 'react-i18next'
import { GlassDialog, GlassDialogText } from '@/components/GlassDialog'
import { useAppStore } from '@/stores/appStore'

/** ConnectionErrorScreen は起動時にサーバへ到達できなかったことを表示します */
export function ConnectionErrorScreen() {
  const { t } = useTranslation('common')
  const setScreen = useAppStore((s) => s.setScreen)

  // スプラッシュへ戻すと起動チェックが最初からやり直され、成功すればそのまま先へ進む。
  const retry = () => setScreen('splash')

  return (
    <div className="min-h-screen bg-op-bg-dark">
      <GlassDialog
        isOpen
        // 起動チェックが通るまで先へ進めないため、閉じる操作も再試行として扱う。
        onClose={retry}
        accent="red"
        title={t('connectionFailed')}
        actions={[{ label: t('retry'), variant: 'confirm', onClick: retry }]}
      >
        <GlassDialogText>{t('connectionFailedDetail')}</GlassDialogText>
      </GlassDialog>
    </div>
  )
}
