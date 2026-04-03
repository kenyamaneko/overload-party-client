import { Outlet } from 'react-router-dom'
import { GameBackground } from './GameBackground'

export function AppShell() {
  return (
    <div className="h-full relative text-op-text flex flex-col">
      <GameBackground />
      <main className="flex-1 overflow-y-auto relative z-[1]">
        <Outlet />
      </main>
    </div>
  )
}
