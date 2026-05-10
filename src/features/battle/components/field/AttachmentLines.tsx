import { useEffect, useMemo, useRef, useState } from 'react'
import type { Field } from '@/types/game'

interface AttachmentLinesProps {
  field: Field
  containerRef: React.RefObject<HTMLDivElement | null>
}

/**
 * SVG overlay that draws connection lines from support-zone attachments
 * to their target resources (network-diagram style).
 */
export function AttachmentLines({ field, containerRef }: AttachmentLinesProps) {
  const [lines, setLines] = useState<{ x1: number; y1: number; x2: number; y2: number }[]>([])
  const rafRef = useRef(0)

  const links = useMemo(() => {
    const result: { supportInstanceID: string; targetInstanceID: string }[] = []
    for (const sup of field.support) {
      if (sup?.targetInstanceID) {
        result.push({
          supportInstanceID: sup.instanceID,
          targetInstanceID: sup.targetInstanceID,
        })
      }
    }
    return result
  }, [field.support])

  // links が空のときは render 中に lines を空へ調整する。
  // effect の早期 return で setLines([]) する代わりに、
  // 「props 変更時の state 調整」パターンで cascade レンダリングを回避する。
  const [prevLinks, setPrevLinks] = useState(links)
  if (prevLinks !== links) {
    setPrevLinks(links)
    if (links.length === 0 && lines.length > 0) {
      setLines([])
    }
  }

  useEffect(() => {
    if (links.length === 0 || !containerRef.current) return

    const compute = () => {
      const container = containerRef.current
      if (!container) return

      const rect = container.getBoundingClientRect()
      const result: typeof lines = []

      for (const link of links) {
        const srcEl = container.querySelector(`[data-instance-id="${link.supportInstanceID}"]`)
        const tgtEl = container.querySelector(`[data-instance-id="${link.targetInstanceID}"]`)
        if (!srcEl || !tgtEl) continue

        const srcRect = srcEl.getBoundingClientRect()
        const tgtRect = tgtEl.getBoundingClientRect()

        result.push({
          x1: srcRect.left + srcRect.width / 2 - rect.left,
          y1: srcRect.top + srcRect.height / 2 - rect.top,
          x2: tgtRect.left + tgtRect.width / 2 - rect.left,
          y2: tgtRect.top + tgtRect.height / 2 - rect.top,
        })
      }

      setLines(result)
    }

    compute()
    // カード配置アニメーション完了後に再計算
    const timer = setTimeout(compute, 300)

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(compute)
    })
    if (containerRef.current) observer.observe(containerRef.current)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(rafRef.current)
      clearTimeout(timer)
    }
  }, [links, containerRef])

  if (lines.length === 0) return null

  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      style={{ width: '100%', height: '100%', zIndex: 5 }}
    >
      {lines.map((line, i) => (
        <line
          key={i}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke="rgba(100, 200, 255, 0.4)"
          strokeWidth={2}
          strokeDasharray="6 3"
        />
      ))}
    </svg>
  )
}
