import { Outlet, useLocation } from 'react-router-dom'
import { BottomTabBar } from './BottomTabBar'

/** Routes where the tab bar should be hidden (fullscreen flows) */
const FULLSCREEN_PATTERNS = ['/matchmaking', '/battle/']

export function AppShell() {
  const { pathname } = useLocation()
  const hideTabBar = FULLSCREEN_PATTERNS.some((p) => pathname.startsWith(p))

  return (
    <div className="h-full relative bg-op-bg-dark text-op-text flex flex-col">
      <main className={`flex-1 overflow-y-auto ${hideTabBar ? '' : 'pb-[calc(var(--gw)*0.14)]'}`}>
        <Outlet />
      </main>
      {!hideTabBar && <BottomTabBar />}
    </div>
  )
}
