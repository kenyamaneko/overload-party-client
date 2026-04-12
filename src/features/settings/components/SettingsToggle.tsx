interface SettingsToggleProps {
  label: string
  enabled: boolean
  onChange: (v: boolean) => void
}

/** SettingsToggle はトグル型の設定項目を表示します */
export function SettingsToggle({ label, enabled, onChange }: SettingsToggleProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <span className="text-sm text-op-text">{label}</span>
      <button
        onClick={() => onChange(!enabled)}
        className={`w-10 h-5 rounded-full transition-colors relative ${
          enabled ? 'bg-op-accent' : 'bg-op-text/20'
        }`}
      >
        <div
          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  )
}
