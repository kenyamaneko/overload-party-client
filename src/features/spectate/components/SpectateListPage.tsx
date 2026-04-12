import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { api } from '@/lib/api/endpoints'
import type { SpectateGameInfo } from '@/stores/spectateStore'

const REFRESH_INTERVAL_MS = 30_000

/** SpectateListPage は観戦可能なゲーム一覧を表示します */
export function SpectateListPage() {
  const { t } = useTranslation('battle')
  const navigate = useNavigate()

  const [games, setGames] = useState<SpectateGameInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchGames = useCallback(async () => {
    const res = await api.getSpectateGames()
    if (res.ok && res.data) {
      setGames(res.data)
      setError(null)
    } else {
      setError(res.error ?? 'Failed to load games')
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchGames()
    const timer = setInterval(fetchGames, REFRESH_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [fetchGames])

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto space-y-4">
      <div className="flex items-center gap-2 pt-2">
        <button
          onClick={() => navigate('/battle')}
          className="text-sm text-op-text/50 hover:text-op-text transition-colors"
        >
          ←
        </button>
        <h1 className="text-lg font-bold text-op-primary">{t('spectate.listTitle')}</h1>
      </div>

      {loading && (
        <p className="text-sm text-op-text/50 text-center py-8">
          {t('spectate.loading')}
        </p>
      )}

      {!loading && error && (
        <p className="text-sm text-red-400 text-center py-8">{error}</p>
      )}

      {!loading && !error && games.length === 0 && (
        <p className="text-sm text-op-text/50 text-center py-8">
          {t('spectate.noGames')}
        </p>
      )}

      {!loading && !error && games.length > 0 && (
        <div className="space-y-3">
          {games.map((game) => (
            <button
              key={game.gameId}
              className="relative w-full text-left p-4 clip-sm bg-op-bg-darker hover:bg-op-primary/10 active:scale-[0.98] transition-all"
              onClick={() => navigate(`/spectate/${game.gameId}`)}
            >
              <div className="absolute inset-0 clip-sm border-2 border-op-primary/20 pointer-events-none" />
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-op-text">
                    {t('spectate.gameId')}: <span className="font-mono text-op-accent">{game.gameId.slice(0, 8)}...</span>
                  </p>
                  <p className="text-xs text-op-text/50">
                    {t('spectate.players')}: {game.player1Id.slice(0, 8)} vs {game.player2Id.slice(0, 8)}
                  </p>
                </div>
                <span className="text-op-accent text-lg">▶</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
