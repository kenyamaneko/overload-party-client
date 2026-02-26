import { PageTransition, Button, Input } from '@/components'
import { useAppStore } from '@/stores/appStore'

export function PasswordResetScreen() {
  const setScreen = useAppStore((s) => s.setScreen)

  return (
    <PageTransition>
      <div className="min-h-screen bg-op-bg-dark flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="bg-op-warning/10 border border-op-warning/30 rounded-lg p-3 mb-6 text-center">
            <p className="text-op-warning text-sm">Dev Mode: Firebase Auth is not enabled yet.</p>
          </div>

          <h1 className="text-2xl font-bold text-op-primary mb-2">Password Reset</h1>
          <p className="text-op-text/60 text-sm mb-6">
            Enter your email address to receive a password reset link.
          </p>

          <Input label="Email" type="email" placeholder="email@example.com" disabled />

          <Button className="w-full mt-6" disabled>
            Send Reset Email
          </Button>

          <button
            className="w-full mt-4 text-op-text/60 text-sm hover:text-op-text transition-colors"
            onClick={() => setScreen('title')}
          >
            Back to Title
          </button>
        </div>
      </div>
    </PageTransition>
  )
}
