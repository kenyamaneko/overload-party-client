import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useHomeData } from '../hooks/useHomeData'
import { PlayerInfoCard } from './PlayerInfoCard'
import { CharacterArea } from './CharacterArea'
import { BattleButton } from './BattleButton'
import { SubButtons } from './SubButtons'
import { DailyTipCard } from './DailyTipCard'
import { AnnouncementsOverlay } from './AnnouncementsOverlay'
import { CloudNewsOverlay } from './CloudNewsOverlay'
import { IconButton } from '@/components/IconButton'
import { usePlayerStore } from '@/stores/playerStore'

export function HomePage() {
  useHomeData()
  const navigate = useNavigate()
  const [showAnnouncements, setShowAnnouncements] = useState(false)
  const [showNews, setShowNews] = useState(false)
  const announcements = usePlayerStore((s) => s.announcements)

  return (
    <div className="h-full flex flex-col overflow-hidden relative">
      {/* Background scanline */}
      <div
        className="absolute left-0 right-0 h-px pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(122,162,247,0.04), transparent)',
          animation: 'scanline 7s linear infinite',
          zIndex: 0,
        }}
      />

      {/* Header */}
      <div className="flex items-center justify-between shrink-0 relative z-[2]" style={{ padding: '18px 16px 14px' }}>
        <div className="flex items-baseline gap-1.5">
          <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: '4px', color: '#fff' }}>OVERLOAD</span>
          <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: '4px', color: '#7aa2f7' }}>PARTY</span>
        </div>
        <div className="flex gap-1.5">
          {/* Announcements */}
          <IconButton label="お知らせ" onClick={() => setShowAnnouncements(true)} badge={announcements.length > 0}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="5.5" stroke="#5a6090" strokeWidth="1.2" />
              <line x1="7" y1="6.2" x2="7" y2="10.2" stroke="#5a6090" strokeWidth="1.4" strokeLinecap="round" />
              <circle cx="7" cy="4.2" r="0.8" fill="#5a6090" />
            </svg>
          </IconButton>
          {/* Cloud News */}
          <IconButton label="クラウドニュース" onClick={() => setShowNews(true)}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="2" y="2.5" width="10" height="9" rx="1" stroke="#5a6090" strokeWidth="1.2" />
              <line x1="4.5" y1="5.5" x2="9.5" y2="5.5" stroke="#5a6090" strokeWidth="1" strokeLinecap="round" />
              <line x1="4.5" y1="7.5" x2="8" y2="7.5" stroke="#5a6090" strokeWidth="1" strokeLinecap="round" />
              <line x1="4.5" y1="9.5" x2="7" y2="9.5" stroke="#5a6090" strokeWidth="1" strokeLinecap="round" />
            </svg>
          </IconButton>
          {/* Settings */}
          <IconButton label="設定" onClick={() => navigate('/settings')}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="2" stroke="#5a6090" strokeWidth="1.2" />
              <path
                d="M7 1.5v1.2M7 11.3v1.2M1.5 7h1.2M11.3 7h1.2M3.1 3.1l.85.85M10.05 10.05l.85.85M3.1 10.9l.85-.85M10.05 3.95l.85-.85"
                stroke="#5a6090" strokeWidth="1.2" strokeLinecap="round"
              />
            </svg>
          </IconButton>
        </div>
      </div>

      {/* Player Status */}
      <div className="shrink-0 relative z-[2]" style={{ padding: '0 16px' }}>
        <PlayerInfoCard />
      </div>

      {/* Character Area (flexible space) */}
      <CharacterArea />

      {/* Bottom actions */}
      <div className="shrink-0 relative z-[2]" style={{ padding: '12px 16px' }}>
        <BattleButton />
        <div style={{ height: 16 }} />
        <SubButtons />
      </div>

      {/* Daily Tip */}
      <div className="shrink-0 relative z-[2]" style={{ padding: '8px 16px 18px' }}>
        <DailyTipCard />
      </div>

      {/* Overlays */}
      <AnnouncementsOverlay open={showAnnouncements} onClose={() => setShowAnnouncements(false)} />
      <CloudNewsOverlay open={showNews} onClose={() => setShowNews(false)} />
    </div>
  )
}
