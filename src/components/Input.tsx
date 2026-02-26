import { type ComponentProps } from 'react'

interface InputProps extends Omit<ComponentProps<'input'>, 'ref'> {
  label?: string
  error?: string
}

export function Input({ label, error, className = '', id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm text-op-text/80">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`bg-op-bg-darker text-op-text rounded-lg px-4 py-2 border border-op-text/20 focus:border-op-primary focus:outline-none transition-colors placeholder:text-op-text/40 ${error ? 'border-op-error' : ''} ${className}`}
        {...props}
      />
      {error && <p className="text-sm text-op-error">{error}</p>}
    </div>
  )
}
