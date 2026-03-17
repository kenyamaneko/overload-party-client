import { useTranslation } from 'react-i18next'
import { useErrorDialogStore } from '@/stores/errorDialogStore'
import { GlassDialog, GlassDialogText } from './GlassDialog'

export function ErrorDialog() {
  const { t } = useTranslation('common')
  const { open, title, message, clearError } = useErrorDialogStore()

  return (
    <GlassDialog
      open={open}
      onClose={clearError}
      accent="red"
      title={title}
      actions={[{ label: t('ok'), variant: 'ok', onClick: clearError }]}
    >
      <GlassDialogText>{message}</GlassDialogText>
    </GlassDialog>
  )
}
