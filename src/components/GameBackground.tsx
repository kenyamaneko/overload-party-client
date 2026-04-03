export function GameBackground() {
  return (
    <div className="op-bg">
      {/* Color blobs */}
      <div className="op-bg-blob" style={{ width: 528, height: 528, top: -132, left: -165, background: 'radial-gradient(circle, #0d3bcc, transparent 65%)', filter: 'blur(115px)', opacity: 0.75 }} />
      <div className="op-bg-blob" style={{ width: 462, height: 462, top: -99, right: -132, background: 'radial-gradient(circle, #7b1fa2, transparent 65%)', filter: 'blur(115px)', opacity: 0.7 }} />
      <div className="op-bg-blob" style={{ width: 429, height: 429, top: 198, left: -66, background: 'radial-gradient(circle, #0097a7, transparent 65%)', filter: 'blur(115px)', opacity: 0.55 }} />
      <div className="op-bg-blob" style={{ width: 396, height: 396, top: 264, right: -66, background: 'radial-gradient(circle, #c2185b, transparent 65%)', filter: 'blur(115px)', opacity: 0.55 }} />
      <div className="op-bg-blob" style={{ width: 594, height: 264, bottom: -33, left: '50%', transform: 'translateX(-50%)', background: 'radial-gradient(circle, #1565c0, transparent 65%)', filter: 'blur(132px)', opacity: 0.6 }} />

      {/* Faction light beams */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 360 780" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
        <defs>
          {/* SHE: blue */}
          <linearGradient id="g-she" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="1" />
            <stop offset="40%" stopColor="#3b82f6" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
          <mask id="m-she">
            <path d="M -20,-20 C 40,130 150,310 200,560 C 210,630 205,690 198,800 L 248,800 C 252,690 248,630 240,560 C 192,310 90,130 32,-20 Z" fill="url(#g-she)" />
          </mask>
          {/* Tenki: cyan */}
          <linearGradient id="g-tenki" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="1" />
            <stop offset="40%" stopColor="#38bdf8" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
          <mask id="m-tenki">
            <path d="M 80,-20 C 118,125 148,295 148,450 C 148,530 140,620 134,800 L 184,800 C 188,620 182,530 184,450 C 184,295 166,125 198,-20 Z" fill="url(#g-tenki)" />
          </mask>
          {/* Sugar: purple */}
          <linearGradient id="g-sugar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="1" />
            <stop offset="40%" stopColor="#a78bfa" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
          </linearGradient>
          <mask id="m-sugar">
            <path d="M 200,-20 C 220,120 210,290 186,440 C 168,540 148,618 138,800 L 188,800 C 196,618 216,540 234,440 C 258,290 252,120 262,-20 Z" fill="url(#g-sugar)" />
          </mask>
          {/* Tuners: pink */}
          <linearGradient id="g-tuners" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f472b6" stopOpacity="1" />
            <stop offset="40%" stopColor="#f472b6" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#f472b6" stopOpacity="0" />
          </linearGradient>
          <mask id="m-tuners">
            <path d="M 340,-20 C 350,120 320,285 272,430 C 242,530 216,615 204,800 L 254,800 C 264,615 288,530 318,430 C 364,285 392,120 390,-20 Z" fill="url(#g-tuners)" />
          </mask>
        </defs>

        <rect width="360" height="780" fill="#3b82f6" mask="url(#m-she)" opacity="0.22" />
        <rect width="360" height="780" fill="#38bdf8" mask="url(#m-tenki)" opacity="0.20" />
        <rect width="360" height="780" fill="#a78bfa" mask="url(#m-sugar)" opacity="0.20" />
        <rect width="360" height="780" fill="#f472b6" mask="url(#m-tuners)" opacity="0.18" />
      </svg>

      {/* Noise texture */}
      <svg className="op-bg-noise" xmlns="http://www.w3.org/2000/svg">
        <filter id="op-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves={3} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#op-noise)" />
      </svg>

      {/* Grid lines */}
      <svg className="op-bg-grid" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="op-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0L0 0 0 32" fill="none" stroke="#a0b4ff" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#op-grid)" />
      </svg>

      {/* Vignettes */}
      <div className="op-bg-vignette-top" />
      <div className="op-bg-vignette-bottom" />
    </div>
  )
}
