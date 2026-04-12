import { usePlayerStore } from '@/stores/playerStore'
import { Panel } from '@/components/Panel'

/** DailyTipCard はデイリー Tips カードを表示します */
export function DailyTipCard() {
  const tip = usePlayerStore((s) => s.dailyTip)

  if (!tip) return null

  return (
    <Panel style={{ padding: '12px 15px' }}>
      <div className="op-corner-tl" style={{ borderColor: 'rgba(122,162,247,0.18)' }} />
      <div className="op-corner-br" style={{ borderColor: 'rgba(122,162,247,0.18)' }} />

      <div className="flex gap-3 items-start">
        <span className="shrink-0 pt-0.5 text-[9px] font-extrabold tracking-widest text-op-accent border-l-2 border-op-accent/35 pl-2">
          TIP
        </span>
        <p className="text-[11px] text-op-text/80 leading-[1.8] m-0" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
          {tip.text}
        </p>
      </div>
    </Panel>
  )
}
