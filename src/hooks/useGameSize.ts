import { useCallback, useRef, useState } from 'react'

const ASPECT_W = 9
const ASPECT_H = 19.5
const TARGET_RATIO = ASPECT_W / ASPECT_H // ≈ 0.4615

/** calcGameSize はコンテナサイズからゲーム画面のピクセルサイズを算出します */
export function calcGameSize(containerW: number, containerH: number) {
  if (containerW <= 0 || containerH <= 0) return { width: 0, height: 0 }

  const containerRatio = containerW / containerH

  if (containerRatio > TARGET_RATIO) {
    // ターゲットより横長 → ピラーボックス（高さ基準）
    const height = containerH
    const width = Math.floor(height * TARGET_RATIO)
    return { width, height }
  } else {
    // ターゲットより縦長 → レターボックス（幅基準）
    const width = containerW
    const height = Math.floor(width / TARGET_RATIO)
    return { width, height }
  }
}

export interface GameSize {
  width: number
  height: number
  ref: (node: HTMLElement | null) => void
}

/** useGameSize はコンテナサイズから 9:19.5 ゲーム画面サイズを算出するフックです */
export function useGameSize(): GameSize {
  const [size, setSize] = useState(() =>
    calcGameSize(window.innerWidth, window.innerHeight),
  )
  const observerRef = useRef<ResizeObserver | null>(null)

  const ref = useCallback((node: HTMLElement | null) => {
    // 前回の observer を破棄
    if (observerRef.current) {
      observerRef.current.disconnect()
      observerRef.current = null
    }

    if (!node) return

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const { width, height } = entry.contentRect
      setSize(calcGameSize(width, height))
    })

    observer.observe(node)
    observerRef.current = observer

    // 初回計測
    const rect = node.getBoundingClientRect()
    setSize(calcGameSize(rect.width, rect.height))
  }, [])

  return { ...size, ref }
}
