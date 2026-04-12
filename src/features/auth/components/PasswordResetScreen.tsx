import { useTranslation } from 'react-i18next'
import { PageTransition, Button, Input } from '@/components'
import { useAppStore } from '@/stores/appStore'

/** PasswordResetScreen はパスワードリセット画面を表示します */
export function PasswordResetScreen() {
  const { t } = useTranslation('auth')
  const setScreen = useAppStore((s) => s.setScreen)

  return (
    <PageTransition>
      <div className="min-h-screen bg-op-bg-dark flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="relative bg-op-warning/10 clip-sm p-3 mb-6 text-center">
            <div className="absolute inset-0 pointer-events-none clip-sm border border-op-warning/30" />
            <p className="text-op-warning text-sm">{t('devModeWarning')}</p>
          </div>

          <h1 className="text-2xl font-bold text-op-primary mb-2">{t('passwordReset.title')}</h1>
          <p className="text-op-text/60 text-sm mb-6">
            {t('passwordReset.description')}
          </p>

          <Input label={t('signup.email')} type="email" placeholder={t('signup.emailPlaceholder')} disabled />

          <Button className="w-full mt-6" disabled>
            {t('passwordReset.submit')}
          </Button>

          <button
            className="w-full mt-4 text-op-text/60 text-sm hover:text-op-text transition-colors"
            onClick={() => setScreen('title')}
          >
            {t('passwordReset.backToTitle')}
          </button>
        </div>
      </div>
    </PageTransition>
  )
}
