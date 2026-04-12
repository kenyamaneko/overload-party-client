import { AnimatePresence } from 'framer-motion'
import { useNavigationStore } from '@/stores/navigationStore'
import { PageTransition } from '@/components'
import { StageIntro } from './StageIntro'
import { StageNameInput } from './StageNameInput'
import { StageNameConfirm } from './StageNameConfirm'
import { StageFactionSelect } from './StageFactionSelect'
import { StageOpMovie } from './StageOpMovie'

/** NavigationStoryPage はナビゲーションストーリー画面を表示します */
export function NavigationStoryPage() {
  const stage = useNavigationStore((s) => s.stage)

  return (
    <PageTransition>
      <div className="min-h-screen bg-op-bg-dark">
        <AnimatePresence mode="wait">
          {stage === 1 && <StageIntro key="intro" />}
          {stage === 2 && <StageNameInput key="name" />}
          {stage === 3 && <StageNameConfirm key="confirm" />}
          {stage === 4 && <StageFactionSelect key="faction" />}
          {stage === 5 && <StageOpMovie key="movie" />}
        </AnimatePresence>
      </div>
    </PageTransition>
  )
}
