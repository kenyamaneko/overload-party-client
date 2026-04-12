import { useTranslation } from 'react-i18next'
import { PageTransition } from '@/components'
import { LoadingSpinner } from '@/components'
import { useSplashCheck } from '@/features/auth/hooks/useSplashCheck'

/** SplashScreen はスプラッシュ画面を表示します */
export function SplashScreen() {
  const { t } = useTranslation('auth')
  useSplashCheck()

  return (
    <PageTransition>
      <div className="min-h-screen bg-op-bg-dark flex flex-col items-center justify-center gap-8">
        <h1 className="text-5xl font-bold text-op-primary tracking-wider">
          {t('appTitle')}
        </h1>
        <LoadingSpinner size="lg" />
      </div>
    </PageTransition>
  )
}
