import { type ComponentProps } from 'react'

interface InputProps extends Omit<ComponentProps<'input'>, 'ref'> {
  label?: string
  error?: string
}

const clipPath = 'polygon(6px 0%, 100% 0%, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0% 100%, 0% 6px)'

/** Input はテキスト入力コンポーネントです */
export function Input({ label, error, className = '', id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={inputId}
          style={{ fontSize: 9, fontWeight: 800, letterSpacing: '2px', color: '#2e3260', textTransform: 'uppercase' }}
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          className={`w-full outline-none transition-colors placeholder:text-op-text/40 ${className}`}
          style={{
            clipPath,
            background: '#12131f',
            color: '#a9b1d6',
            padding: '9px 14px',
            fontSize: 12,
            fontFamily: "'JetBrains Mono', monospace",
            border: 'none',
          }}
          {...props}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            clipPath,
            border: `1px solid ${error ? 'rgba(247,118,142,0.5)' : '#1e1f35'}`,
            transition: 'border-color 0.15s',
          }}
        />
      </div>
      {error && <p style={{ fontSize: 9, color: '#f7768e', marginTop: 2 }}>{error}</p>}
    </div>
  )
}
