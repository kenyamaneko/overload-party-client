import { NavLink } from 'react-router-dom'

const tabs = [
  { to: '/home', label: 'Home', icon: '⌂' },
  { to: '/cards', label: 'Cards', icon: '♠' },
  { to: '/battle', label: 'Battle', icon: '⚔' },
  { to: '/shop', label: 'Shop', icon: '🛒' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
] as const

export function BottomTabBar() {
  return (
    <nav
      className="absolute bottom-0 left-0 right-0 bg-op-bg-darker border-t border-op-primary/20 z-50 shrink-0"
      style={{ height: 'calc(var(--gw) * 0.14)' }}
    >
      <div
        className="flex items-center justify-around h-full"
        style={{ fontSize: 'calc(var(--gw) * 0.03)' }}
      >
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors ${
                isActive
                  ? 'text-op-primary'
                  : 'text-op-text/50 hover:text-op-text/80'
              }`
            }
          >
            <span style={{ fontSize: 'calc(var(--gw) * 0.05)' }} className="leading-none">{tab.icon}</span>
            <span>{tab.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
