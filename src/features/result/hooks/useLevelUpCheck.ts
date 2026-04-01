import { useEffect, useRef, useState } from 'react'
import { usePlayerStore } from '@/stores/playerStore'
import { api } from '@/lib/api'

const INITIAL_DELAY_MS = 2_000
const RETRY_DELAY_MS = 3_000

/**
 * 結果画面で player API を叩き、レベルアップを検出するフック。
 * exp 付与はゲーム終了後に非同期で行われるため、初回 fetch で変化がなければ1回リトライする。
 */
export function useLevelUpCheck() {
  const [newLevel, setNewLevel] = useState<number | null>(null)
  const oldLevelRef = useRef(usePlayerStore.getState().player?.level ?? 0)
  const checkedRef = useRef(false)

  useEffect(() => {
    if (checkedRef.current) return
    checkedRef.current = true

    const oldLevel = oldLevelRef.current

    const check = async (): Promise<boolean> => {
      try {
        const res = await api.getPlayer()
        if (!res.ok || !res.data) return false

        if (res.data.level > oldLevel) {
          setNewLevel(res.data.level)
          usePlayerStore.setState({ player: res.data })
          return true
        }
        return false
      } catch (e) {
        console.warn('[useLevelUpCheck] unexpected error:', e)
        return false
      }
    }

    const run = async () => {
      await sleep(INITIAL_DELAY_MS)
      const found = await check()
      if (!found) {
        await sleep(RETRY_DELAY_MS)
        await check()
      }
    }

    run()
  }, [])

  const dismiss = () => setNewLevel(null)

  return { newLevel, dismiss }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
