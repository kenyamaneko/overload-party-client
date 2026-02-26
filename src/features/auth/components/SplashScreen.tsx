import { PageTransition } from '@/components'
import { LoadingSpinner } from '@/components'
import { useSplashCheck } from '@/features/auth/hooks/useSplashCheck'

export function SplashScreen() {
  useSplashCheck()

  return (
    <PageTransition>
      <div className="min-h-screen bg-op-bg-dark flex flex-col items-center justify-center gap-8">
        <h1 className="text-5xl font-bold text-op-primary tracking-wider">
          OVERLOAD PARTY
        </h1>
        <LoadingSpinner size="lg" />
      </div>
    </PageTransition>
  )
}
