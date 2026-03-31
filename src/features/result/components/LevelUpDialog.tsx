import { useTranslation } from 'react-i18next'
import { GlassDialog, GlassDialogText } from '@/components/GlassDialog'

interface LevelUpDialogProps {
  level: number
  onClose: () => void
}

export function LevelUpDialog({ level, onClose }: LevelUpDialogProps) {
  const { t } = useTranslation('result')

  return (
    <GlassDialog
      open
      onClose={onClose}
      accent="green"
      title={t('levelUp')}
      actions={[{ label: 'OK', variant: 'ok', onClick: onClose }]}
    >
      <GlassDialogText>{t('newLevel', { level })}</GlassDialogText>
    </GlassDialog>
  )
}
