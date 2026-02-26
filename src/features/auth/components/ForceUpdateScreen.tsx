import { PageTransition, Button } from '@/components'
import { useAppStore } from '@/stores/appStore'

export function ForceUpdateScreen() {
  const storeUrl = useAppStore((s) => s.storeUrl)

  function handleOpenStore() {
    if (storeUrl) {
      window.open(storeUrl, '_blank')
    }
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-op-bg-dark flex flex-col items-center justify-center gap-6 p-6 text-center">
        <div className="text-6xl">📦</div>
        <h1 className="text-2xl font-bold text-op-primary">Update Required</h1>
        <p className="text-op-text max-w-sm">
          A new version of Overload Party is available. Please update to continue.
        </p>
        <Button onClick={handleOpenStore}>
          Open Store
        </Button>
      </div>
    </PageTransition>
  )
}
