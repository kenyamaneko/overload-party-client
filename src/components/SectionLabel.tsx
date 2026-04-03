interface SectionLabelProps {
  children: string
}

export function SectionLabel({ children }: SectionLabelProps) {
  return <div className="op-sec-label">{children}</div>
}
