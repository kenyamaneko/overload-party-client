import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { GlassDialog, GlassDialogText } from './GlassDialog'
import { useGameStore } from '@/stores/gameStore'
import { useBattleStore } from '@/stores/battleStore'

/** ServerUpdateDialog はサーバー更新による切断を通知し、ホームへの離脱を促すダイアログです */
export function ServerUpdateDialog() {
  const { t } = useTranslation('common')
  const navigate = useNavigate()
  const isVisible = useGameStore((s) => s.isServerUpdating)
  const resetGame = useGameStore((s) => s.resetGame)
  const resetBattle = useBattleStore((s) => s.reset)

  function handleReturnHome() {
    resetGame()
    resetBattle()
    navigate('/home')
  }

  return (
    <GlassDialog
      isOpen={isVisible}
      onClose={handleReturnHome}
      accent="yellow"
      icon="🔧"
      title={t('serverUpdate')}
      actions={[{ label: t('serverUpdateReturnHome'), variant: 'ok', onClick: handleReturnHome }]}
    >
      <GlassDialogText>{t('serverUpdateDetail')}</GlassDialogText>
    </GlassDialog>
  )
}
