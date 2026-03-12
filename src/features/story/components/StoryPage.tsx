import { useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PageTransition } from '@/components'
import { StoryPlayer } from './StoryPlayer'
import { getScript } from '../data/scripts'
import { parseKs } from '../parser'

export function StoryPage() {
  const { scenarioId } = useParams<{ scenarioId: string }>()
  const navigate = useNavigate()
  const { i18n } = useTranslation()

  const lang = i18n.language.startsWith('ja') ? 'ja' : 'en'
  const source = scenarioId ? getScript(scenarioId, lang) : null

  const commands = useMemo(() => {
    if (!source) return null
    return parseKs(source)
  }, [source])

  if (!commands) {
    navigate(-1)
    return null
  }

  function handleComplete() {
    navigate(-1)
  }

  return (
    <PageTransition>
      <div className="h-full bg-op-bg-dark">
        <StoryPlayer commands={commands} onComplete={handleComplete} />
      </div>
    </PageTransition>
  )
}
