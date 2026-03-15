import { useTranslation } from 'react-i18next'
import { GlassDialog } from './GlassDialog'
import { LoadingSpinner } from './LoadingSpinner'

interface ConnectingDialogProps {
  open: boolean
}

export function ConnectingDialog({ open }: ConnectingDialogProps) {
  const { t } = useTranslation('common')

  return (
    <GlassDialog
      open={open}
      onClose={() => {}}
      accent="blue"
      title={t('connecting')}
      actions={[]}
    >
      <div className="flex justify-center py-2">
        <LoadingSpinner />
      </div>
    </GlassDialog>
  )
}
