import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { BackButton } from '@/components/BackButton'
import { PageTransition, LoadingSpinner } from '@/components'
import { useScenarioStore } from '@/stores/scenarioStore'
import type { EpisodeWithStatus } from '@kenyamaneko/overload-party-api-scenario'

const FACTION_COLORS: Record<string, string> = {
  SHE: 'from-blue-500/30 to-blue-900/60',
  Tenki: 'from-sky-400/30 to-sky-900/60',
  Sugar: 'from-pink-400/30 to-pink-900/60',
  Tuners: 'from-amber-400/30 to-amber-900/60',
}

const DEFAULT_COLOR = 'from-purple-500/30 to-purple-900/60'

function EpisodeCard({ episode }: { episode: EpisodeWithStatus }) {
  const { t } = useTranslation('scenario')
  const navigate = useNavigate()

  const gradientColor = episode.faction
    ? (FACTION_COLORS[episode.faction] ?? DEFAULT_COLOR)
    : DEFAULT_COLOR

  return (
    <motion.button
      whileTap={episode.is_unlocked ? { scale: 0.98 } : undefined}
      onClick={() => {
        if (episode.is_unlocked) {
          navigate(`/story/${episode.episode_id}`)
        }
      }}
      disabled={!episode.is_unlocked}
      className={`relative w-full clip-md overflow-hidden text-left ${
        !episode.is_unlocked ? 'opacity-50' : ''
      }`}
    >
      <div className="absolute inset-0 clip-btn border-[3px] border-[rgba(122,162,247,0.18)] pointer-events-none z-10" />
      <div className={`bg-gradient-to-r ${gradientColor} p-4 min-h-[80px] flex flex-col justify-end`}>
        <h3 className="text-sm font-bold text-white drop-shadow-md">
          {episode.title}
        </h3>

        {episode.is_completed && (
          <span className="absolute top-2 right-2 bg-op-success/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            {t('completed')}
          </span>
        )}

        {!episode.is_unlocked && episode.lock_reasons.length > 0 && (
          <div className="text-[11px] text-white/70 mt-1 space-y-0.5">
            {episode.lock_reasons.map((reason, i) => (
              <p key={i}>
                {reason.type === 'level' &&
                  t('lockReason.level', {
                    required: reason.required_level,
                    current: reason.current_level,
                  })}
                {reason.type === 'faction' &&
                  t('lockReason.faction', { required: reason.required_faction })}
                {reason.type === 'episode' && t('lockReason.episode')}
              </p>
            ))}
          </div>
        )}

        {!episode.is_unlocked && (
          <span className="absolute top-2 right-2 text-white/60 text-lg">🔒</span>
        )}
      </div>
    </motion.button>
  )
}

/** ScenarioListPage はシナリオ一覧画面を表示します */
export function ScenarioListPage() {
  const { t } = useTranslation('scenario')
  const { episodes, isLoading, fetchEpisodes } = useScenarioStore()

  useEffect(() => {
    fetchEpisodes()
  }, [fetchEpisodes])

  return (
    <PageTransition>
      <div className="min-h-screen bg-op-bg-dark p-4">
        <div className="mb-1.5">
          <BackButton />
        </div>
        <h1 className="text-lg font-bold text-op-text mb-4">{t('title')}</h1>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner />
          </div>
        ) : episodes.length === 0 ? (
          <p className="text-center text-op-text-muted py-12">{t('empty')}</p>
        ) : (
          <div className="flex flex-col gap-3 pb-20">
            {episodes.map((ep) => (
              <EpisodeCard key={ep.episode_id} episode={ep} />
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  )
}
