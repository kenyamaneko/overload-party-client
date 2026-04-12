import { useTranslation } from 'react-i18next'
import { PageTransition, Button, Input } from '@/components'
import { useAppStore } from '@/stores/appStore'

/** SignupScreen はユーザー登録画面を表示します */
export function SignupScreen() {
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

          <h1 className="text-2xl font-bold text-op-primary mb-6">{t('signup.title')}</h1>

          <div className="flex flex-col gap-4">
            <Input label={t('signup.nickname')} placeholder={t('signup.nicknamePlaceholder')} maxLength={16} disabled />
            <Input label={t('signup.email')} type="email" placeholder={t('signup.emailPlaceholder')} disabled />
            <Input label={t('signup.password')} type="password" placeholder={t('signup.passwordPlaceholder')} disabled />
          </div>

          <Button className="w-full mt-6" disabled>
            {t('signup.submit')}
          </Button>

          <button
            className="w-full mt-4 text-op-text/60 text-sm hover:text-op-text transition-colors"
            onClick={() => setScreen('title')}
          >
            {t('signup.backToTitle')}
          </button>
        </div>
      </div>
    </PageTransition>
  )
}
