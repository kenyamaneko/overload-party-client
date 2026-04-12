import { useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

/** BattleButton はバトルへ遷移するボタンを表示します */
export function BattleButton() {
  const { t } = useTranslation('home')
  const navigate = useNavigate()
  const flashRef = useRef<HTMLDivElement>(null)
  const rippleRef = useRef<HTMLDivElement>(null)
  const borderRef = useRef<HTMLDivElement>(null)

  const spawnRipple = useCallback((x: number, y: number, rect: DOMRect) => {
    const wrap = rippleRef.current
    if (!wrap) return
    const sz = 260
    const r = document.createElement('div')
    r.className = 'absolute rounded-full pointer-events-none'
    Object.assign(r.style, {
      width: `${sz}px`, height: `${sz}px`,
      background: 'rgba(179,136,255,0.3)',
      left: `${x - rect.left - sz / 2}px`, top: `${y - rect.top - sz / 2}px`,
      transform: 'scale(0)', opacity: '0.4',
      transition: 'transform 0.45s ease-out, opacity 0.45s ease-out',
    })
    wrap.appendChild(r)
    requestAnimationFrame(() => { r.style.transform = 'scale(1)'; r.style.opacity = '0' })
    setTimeout(() => r.remove(), 480)
  }, [])

  return (
    <button
      onClick={() => navigate('/battle')}
      className="op-battle-btn"
      onMouseEnter={() => {
        if (borderRef.current) borderRef.current.style.borderColor = 'rgba(179,136,255,0.5)'
      }}
      onMouseLeave={() => {
        if (flashRef.current) flashRef.current.style.background = ''
        if (borderRef.current) borderRef.current.style.borderColor = ''
      }}
      onMouseDown={(e) => {
        spawnRipple(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect())
        if (flashRef.current) flashRef.current.style.background = 'rgba(179,136,255,0.14)'
        e.currentTarget.style.background = 'rgba(34,24,56,0.95)'
        if (borderRef.current) borderRef.current.style.borderColor = 'rgba(179,136,255,0.65)'
      }}
      onMouseUp={(e) => {
        if (flashRef.current) flashRef.current.style.background = ''
        e.currentTarget.style.background = ''
      }}
      onTouchStart={(e) => {
        const touch = e.touches[0]
        if (!touch) return
        spawnRipple(touch.clientX, touch.clientY, e.currentTarget.getBoundingClientRect())
        if (flashRef.current) flashRef.current.style.background = 'rgba(179,136,255,0.14)'
        e.currentTarget.style.background = 'rgba(34,24,56,0.95)'
      }}
      onTouchEnd={(e) => {
        if (flashRef.current) flashRef.current.style.background = ''
        e.currentTarget.style.background = ''
      }}
    >
      <div ref={borderRef} className="op-btn-border" />
      <div ref={flashRef} className="absolute inset-0 pointer-events-none clip-btn transition-[background] duration-75" />
      <div ref={rippleRef} className="absolute inset-0 overflow-hidden pointer-events-none clip-btn" />
      <span className="relative z-[1]">{t('battleButton')}</span>
    </button>
  )
}
