import type { ShipmentSummary } from '../shared/engine'

export function ReadinessRing({ score, size = 168, status }: { score: number; size?: number; status?: string }) {
  const stroke = 9
  const radius = (size - stroke * 2) / 2
  const circumference = 2 * Math.PI * radius
  const dash = (Math.min(100, Math.max(0, score)) / 100) * circumference
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e4f1e9" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#0f9e70"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference - dash}`}
          className="transition-[stroke-dasharray] duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-[2.4rem] leading-none font-medium tracking-[-0.06em] text-forest">
            {score}
            <span className="ml-0.5 text-[0.4em] font-normal text-faint">/100</span>
          </p>
          <p className="caps mt-2 text-[8px] text-faint">Export readiness</p>
          {status && <p className="mt-1 text-[10px] font-semibold text-gold">{status}</p>}
        </div>
      </div>
    </div>
  )
}

export function TrendChart({ data, height = 190 }: { data: { week: string; score: number }[]; height?: number }) {
  const width = 560
  const pad = { top: 16, right: 14, bottom: 26, left: 30 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom
  const min = 40
  const max = 100
  const x = (i: number) => pad.left + (i / Math.max(1, data.length - 1)) * innerW
  const y = (score: number) => pad.top + innerH - ((score - min) / (max - min)) * innerH
  const points = data.map((d, i) => [x(i), y(d.score)] as const)
  const line = points.map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${px.toFixed(2)} ${py.toFixed(2)}`).join(' ')
  const area = `${line} L ${x(data.length - 1).toFixed(2)} ${pad.top + innerH} L ${pad.left} ${pad.top + innerH} Z`
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Readiness trend over eight weeks">
      <defs>
        <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f9e70" stopOpacity="0.22" />
          <stop offset="1" stopColor="#0f9e70" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[50, 60, 70, 80, 90, 100].map((tick) => (
        <g key={tick}>
          <line x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} stroke="#e4f1e9" strokeDasharray="2 5" />
          <text x={pad.left - 8} y={y(tick) + 3} textAnchor="end" fontSize="9" fill="#84968c">{tick}</text>
        </g>
      ))}
      <path d={area} fill="url(#trend-fill)" />
      <path d={line} fill="none" stroke="#0f9e70" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      {points.map(([px, py], i) => (
        <g key={data[i].week}>
          <circle cx={px} cy={py} r={i === data.length - 1 ? 4 : 2.6} fill="#fff" stroke={i === data.length - 1 ? '#a98545' : '#0f9e70'} strokeWidth="1.8" />
          <text x={px} y={height - 7} textAnchor="middle" fontSize="9" fill="#84968c">{data[i].week}</text>
        </g>
      ))}
    </svg>
  )
}

export function Donut({ data, size = 150 }: { data: { label: string; value: number; color: string }[]; size?: number }) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  const radius = 54
  const circumference = 2 * Math.PI * radius
  let offset = 0
  return (
    <svg viewBox="0 0 140 140" width={size} height={size} role="img" aria-label="Value split by destination">
      <circle cx="70" cy="70" r={radius} fill="none" stroke="#e8f3ec" strokeWidth="14" />
      {data.map((item) => {
        const length = (item.value / total) * circumference
        const dashOffset = -offset
        offset += length
        return (
          <circle key={item.label} cx="70" cy="70" r={radius} fill="none" stroke={item.color} strokeWidth="14"
            strokeDasharray={`${Math.max(0, length - 3)} ${circumference}`} strokeDashoffset={dashOffset}
            transform="rotate(-90 70 70)" strokeLinecap="round" />
        )
      })}
      <text x="70" y="67" textAnchor="middle" fontSize="17" fontWeight="600" fill="#0a3224">5</text>
      <text x="70" y="81" textAnchor="middle" fontSize="7" fill="#84968c" letterSpacing="1.2">MARKETS</text>
    </svg>
  )
}

export function StatusBadge({ status }: { status: ShipmentSummary['status'] }) {
  return status === 'ready' ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald/25 bg-emerald-soft px-2.5 py-0.5 text-[11px] font-medium text-emerald-deep">
      <span className="size-1.5 rounded-full bg-emerald" /> Ready to file
    </span>
  ) : status === 'hold' ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-danger/20 bg-[#fbf0ee] px-2.5 py-0.5 text-[11px] font-medium text-danger">
      <span className="size-1.5 rounded-full bg-danger" /> Hold
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-warn/25 bg-[#fdf7e8] px-2.5 py-0.5 text-[11px] font-medium text-warn">
      <span className="size-1.5 rounded-full bg-warn" /> Requires correction
    </span>
  )
}
