import { PageTransition, Button, Input } from '@/components'
import { useAppStore } from '@/stores/appStore'

export function SignupScreen() {
  const setScreen = useAppStore((s) => s.setScreen)

  return (
    <PageTransition>
      <div className="min-h-screen bg-op-bg-dark flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="bg-op-warning/10 border border-op-warning/30 rounded-lg p-3 mb-6 text-center">
            <p className="text-op-warning text-sm">Dev Mode: Firebase Auth is not enabled yet.</p>
          </div>

          <h1 className="text-2xl font-bold text-op-primary mb-6">Sign Up</h1>

          <div className="flex flex-col gap-4">
            <Input label="Nickname" placeholder="1-16 characters" maxLength={16} disabled />
            <Input label="Email" type="email" placeholder="email@example.com" disabled />
            <Input label="Password" type="password" placeholder="8+ characters" disabled />
          </div>

          <Button className="w-full mt-6" disabled>
            Sign Up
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
