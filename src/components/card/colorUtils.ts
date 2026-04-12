/** 2つの16進数カラーを指定比率でミックスします。ratio=0 は colorB、ratio=1 は colorA を返します */
export function mixHexColor(colorA: string, colorB: string, ratio: number): string {
  const parseHex = (hex: string) => {
    const h = hex.replace('#', '')
    return [
      parseInt(h.substring(0, 2), 16),
      parseInt(h.substring(2, 4), 16),
      parseInt(h.substring(4, 6), 16),
    ]
  }

  const a = parseHex(colorA)
  const b = parseHex(colorB)

  const mix = (i: number) => Math.round((a[i] ?? 0) * ratio + (b[i] ?? 0) * (1 - ratio))

  return `#${mix(0).toString(16).padStart(2, '0')}${mix(1).toString(16).padStart(2, '0')}${mix(2).toString(16).padStart(2, '0')}`
}

/** 16進数カラーを #222222 とミックスしてボーダーカラーを返します */
export function mixBorderColor(primary: string, ratio: number): string {
  return mixHexColor(primary, '#222222', ratio)
}
