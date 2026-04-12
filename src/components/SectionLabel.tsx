interface SectionLabelProps {
  children: string
}

/** SectionLabel はセクション見出しラベルを表示します */
export function SectionLabel({ children }: SectionLabelProps) {
  return <div className="op-sec-label">{children}</div>
}
