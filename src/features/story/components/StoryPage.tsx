import { useParams, useNavigate } from 'react-router-dom'
import { PageTransition } from '@/components'
import { StoryPlayer } from './StoryPlayer'
import { getScenario } from '../data/scenarios'

export function StoryPage() {
  const { scenarioId } = useParams<{ scenarioId: string }>()
  const navigate = useNavigate()

  const scenario = scenarioId ? getScenario(scenarioId) : null

  if (!scenario) {
    navigate(-1)
    return null
  }

  function handleComplete() {
    navigate(-1)
  }

  return (
    <PageTransition>
      <div className="h-full bg-op-bg-dark">
        <StoryPlayer scenario={scenario} onComplete={handleComplete} />
      </div>
    </PageTransition>
  )
}
