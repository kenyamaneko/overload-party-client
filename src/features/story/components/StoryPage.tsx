import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PageTransition, LoadingSpinner } from '@/components'
import { StoryPlayer } from './StoryPlayer'
import { parseKs } from '../parser'
import { api } from '@/lib/api/endpoints'
import { useScenarioStore } from '@/stores/scenarioStore'

/** StoryPage はストーリー再生画面を表示します */
export function StoryPage() {
  const { scenarioId } = useParams<{ scenarioId: string }>()
  const navigate = useNavigate()
  const { i18n } = useTranslation()
  const completeEpisode = useScenarioStore((s) => s.completeEpisode)

  const lang = i18n.language.startsWith('ja') ? 'ja' : 'en'
  const [source, setSource] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  // scenarioId / lang 変化時に source/isLoading を render 中にリセットする (effect 内 setState による
  // cascading render を回避)。scenarioId 欠損時は isLoading を即時 false にして navigate(-1) を促す。
  const fetchKey = `${scenarioId ?? ''}::${lang}`
  const [prevFetchKey, setPrevFetchKey] = useState(fetchKey)
  if (prevFetchKey !== fetchKey) {
    setPrevFetchKey(fetchKey)
    setSource(null)
    setIsLoading(scenarioId !== undefined)
  }

  useEffect(() => {
    if (!scenarioId) return
    let cancelled = false
    api.getScenarioScript(scenarioId, lang).then((res) => {
      if (cancelled) return
      if (res.ok && res.data) {
        setSource(res.data.script)
      }
      setIsLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [scenarioId, lang])

  const commands = useMemo(() => {
    if (!source) return null
    return parseKs(source)
  }, [source])

  if (isLoading) {
    return (
      <PageTransition>
        <div className="h-full bg-op-bg-dark flex items-center justify-center">
          <LoadingSpinner />
        </div>
      </PageTransition>
    )
  }

  if (!commands) {
    navigate(-1)
    return null
  }

  function handleComplete() {
    if (scenarioId) {
      completeEpisode(scenarioId)
    }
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
