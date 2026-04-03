import { useNavigate } from 'react-router-dom'
import { useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'

const items = [
  { key: 'storyButton', to: '/scenarios' },
  { key: 'deckButton',  to: '/decks' },
  { key: 'shopButton',  to: '/shop' },
] as const

function SubBtn({ i18nKey, to }: { i18nKey: string; to: string }) {
  const { t } = useTranslation('home')
  const navigate = useNavigate()
  const flashRef = useRef<HTMLDivElement>(null)

  const spawnRipple = useCallback((x: number, y: number, rect: DOMRect) => {
    const wrap = flashRef.current
    if (!wrap) return
    const sz = 160
    const r = document.createElement('div')
    r.className = 'absolute rounded-full pointer-events-none'
    Object.assign(r.style, {
      width: `${sz}px`, height: `${sz}px`,
      background: 'rgba(163,214,255,0.22)',
      left: `${x - rect.left - sz / 2}px`, top: `${y - rect.top - sz / 2}px`,
      transform: 'scale(0)', opacity: '0.4',
      transition: 'transform 0.4s ease-out, opacity 0.4s ease-out',
    })
    wrap.appendChild(r)
    requestAnimationFrame(() => { r.style.transform = 'scale(1)'; r.style.opacity = '0' })
    setTimeout(() => r.remove(), 420)
  }, [])

  return (
    <button
      onClick={() => navigate(to)}
      className="op-sub-btn flex-1"
      onMouseEnter={(e) => { e.currentTarget.classList.add('is-hover') }}
      onMouseLeave={(e) => { e.currentTarget.classList.remove('is-hover'); if (flashRef.current) flashRef.current.style.background = '' }}
      onMouseDown={(e) => {
        spawnRipple(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect())
        if (flashRef.current) flashRef.current.style.background = 'rgba(163,214,255,0.12)'
        e.currentTarget.style.transform = 'scale(0.96)'
      }}
      onMouseUp={(e) => { if (flashRef.current) flashRef.current.style.background = ''; e.currentTarget.style.transform = '' }}
      onTouchStart={(e) => {
        const touch = e.touches[0]
        if (!touch) return
        spawnRipple(touch.clientX, touch.clientY, e.currentTarget.getBoundingClientRect())
        if (flashRef.current) flashRef.current.style.background = 'rgba(163,214,255,0.12)'
        e.currentTarget.style.transform = 'scale(0.96)'
      }}
      onTouchEnd={(e) => { if (flashRef.current) flashRef.current.style.background = ''; e.currentTarget.style.transform = '' }}
    >
      <div className="op-sub-btn-border" />
      <div ref={flashRef} className="absolute inset-0 pointer-events-none overflow-hidden transition-[background] duration-75" />
      <span className="relative z-[1]">{t(i18nKey)}</span>
    </button>
  )
}

export function SubButtons() {
  return (
    <div className="flex gap-1.5">
      {items.map((item) => (
        <SubBtn key={item.key} i18nKey={item.key} to={item.to} />
      ))}
    </div>
  )
}
