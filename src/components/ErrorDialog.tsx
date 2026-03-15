import { useErrorDialogStore } from '@/stores/errorDialogStore'
import { GlassDialog, GlassDialogText } from './GlassDialog'

export function ErrorDialog() {
  const { open, title, message, clearError } = useErrorDialogStore()

  return (
    <GlassDialog
      open={open}
      onClose={clearError}
      accent="red"
      title={title}
      actions={[{ label: 'OK', variant: 'ok', onClick: clearError }]}
    >
      <GlassDialogText>{message}</GlassDialogText>
    </GlassDialog>
  )
}
