import { useTranslation } from 'react-i18next'
import { useErrorDialogStore } from '@/stores/errorDialogStore'
import { GlassDialog, GlassDialogText } from './GlassDialog'

/**
 * titleKey / messageKey は i18n 翻訳キー（例: 'common:error'）または
 * サーバーから返される生文字列のどちらでもよい。
 * i18next はキーに該当しなければ文字列をそのまま返す。
 */
export function ErrorDialog() {
  const { t } = useTranslation('common')
  const { isOpen, titleKey, messageKey, clearError } = useErrorDialogStore()

  return (
    <GlassDialog
      isOpen={isOpen}
      onClose={clearError}
      accent="red"
      title={t(titleKey)}
      actions={[{ label: t('ok'), variant: 'ok', onClick: clearError }]}
    >
      <GlassDialogText>{t(messageKey)}</GlassDialogText>
    </GlassDialog>
  )
}
