import { useTranslation } from 'react-i18next'
import { GlassDialog } from './GlassDialog'
import { LoadingSpinner } from './LoadingSpinner'

interface ConnectingDialogProps {
  isOpen: boolean
  onCancel?: () => void
}

/** ConnectingDialog は接続中のダイアログを表示します */
export function ConnectingDialog({ isOpen, onCancel }: ConnectingDialogProps) {
  const { t } = useTranslation('common')

  return (
    <GlassDialog
      isOpen={isOpen}
      onClose={() => onCancel?.()}
      accent="blue"
      title={t('connecting')}
      actions={onCancel ? [
        { label: t('cancel'), variant: 'cancel', onClick: onCancel },
      ] : []}
    >
      <div className="flex justify-center py-2">
        <LoadingSpinner />
      </div>
    </GlassDialog>
  )
}
