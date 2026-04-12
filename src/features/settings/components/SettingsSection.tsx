import type { ReactNode } from 'react'

interface SettingsSectionProps {
  title: string
  children: ReactNode
}

/** SettingsSection は設定画面のセクションを表示します */
export function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <section>
      <h2 className="text-xs font-bold text-op-text/40 uppercase tracking-wider mb-2">{title}</h2>
      <div className="op-panel divide-y divide-op-primary/10">
        {children}
      </div>
    </section>
  )
}
