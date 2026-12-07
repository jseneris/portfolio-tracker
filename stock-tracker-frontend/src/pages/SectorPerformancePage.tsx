import { useEffect, useState } from 'react'
import { getSectorPerformance, type SectorPerformance } from '../api'

const COLORS = ['#2563eb', '#dc2626', '#15803d', '#9333ea', '#c2410c', '#0e7490',
  '#be185d', '#4d7c0f', '#7c3aed', '#b45309', '#475569']

type Series = SectorPerformance['series'][number]

export function SectorPerformanceChart({ series, hidden }: { series: Series[]; hidden: string[] }) {
  const visible = series.filter((item) => !hidden.includes(item.ticker))
  const points = visible.flatMap((item) => item.points)
  if (!points.length) return <p>Select at least one ETF to show its performance.</p>
  const dates = points.map((point) => point.date).sort()
  const first = Date.parse(dates[0])
  const last = Date.parse(dates[dates.length - 1])
  const values = points.map((point) => point.value)
  const min = Math.min(0, ...values)
  const max = Math.max(0, ...values)
  const padding = Math.max(1, (max - min) * 0.05)
  const low = min - padding
  const high = max + padding
  const x = (date: string) => 80 + (Date.parse(date) - first) / Math.max(1, last - first) * 820
  const y = (value: number) => 20 + (high - value) / (high - low) * 220
  return <div className="line-chart-viewport" tabIndex={0} role="region" aria-label="ETF performance plot; scroll horizontally on smaller screens">
    <svg className="comparison-chart" viewBox="0 0 920 300" role="img" aria-label="Six-month adjusted ETF performance">
      {Array.from({ length: 5 }, (_, index) => {
        const value = high - index / 4 * (high - low)
        return <g key={index}>
          <line x1="80" x2="900" y1={y(value)} y2={y(value)} stroke="#e2e8f0" />
          <text x="72" y={y(value) + 4} textAnchor="end" fontSize="11">{value.toFixed(1)}%</text>
        </g>
      })}
      <line x1="80" x2="900" y1={y(0)} y2={y(0)} stroke="#64748b" strokeDasharray="4 3" />
      <text x="80" y="266" fontSize="11">{dates[0]}</text>
      <text x="900" y="266" textAnchor="end" fontSize="11">{dates[dates.length - 1]}</text>
      {visible.map((item) => <path key={item.ticker} fill="none" stroke={COLORS[series.indexOf(item) % COLORS.length]}
        strokeWidth="2" d={item.points.map((point, index) =>
          `${index ? 'L' : 'M'} ${x(point.date).toFixed(2)} ${y(point.value).toFixed(2)}`).join(' ')}>
        <title>{`${item.label} (${item.ticker})`}</title>
      </path>)}
    </svg>
  </div>
}

export default function SectorPerformancePage() {
  const [sector, setSector] = useState<string | undefined>()
  const [data, setData] = useState<SectorPerformance | null>(null)
  const [error, setError] = useState('')
  const [hidden, setHidden] = useState<string[]>([])

  useEffect(() => {
    let cancelled = false
    setData(null)
    setError('')
    setHidden([])
    getSectorPerformance(sector).then((result) => {
      if (!cancelled) setData(result)
    }).catch((reason: unknown) => {
      if (!cancelled) setError(reason instanceof Error ? reason.message : 'Unable to load ETF performance.')
    })
    return () => { cancelled = true }
  }, [sector])

  return <section>
    <h1>Sectors and Industries</h1>
    <p className="hint">Six-month performance uses Yahoo Finance adjusted ETF closes, including distributions and splits.
      The latest value may be intraday. Sector ETFs track S&amp;P Select Sector indexes; they are proxies, not index returns.
      Industry and theme ETFs are a curated, incomplete selection and may include global companies or overlap other sectors.
      They do not represent the complete S&amp;P 500 classification. Industry-group and sub-industry indexes are not shown.</p>
    {sector ? <button type="button" onClick={() => setSector(undefined)}>Back to sectors</button> : null}
    {error ? <p role="alert">{error}</p> : null}
    {!data && !error ? <p>Loading ETF performance...</p> : null}
    {data ? <div className="comparison-chart-wrap">
      <h2>{data.sector ? `${data.sector.label}: industry and theme ETFs` : 'Sector ETFs'}</h2>
      <p className="hint">Requested period: {data.startDate} to {data.endDate}. Each line starts at its first available close in the period.</p>
      {data.unavailable.length ? <p role="alert">Six-month history unavailable for: {data.unavailable.join(', ')}.</p> : null}
      <SectorPerformanceChart series={data.series} hidden={hidden} />
      <div className="sector-performance-list">
        {data.series.map((item, index) => {
          const first = item.points[0]
          const last = item.points[item.points.length - 1]
          return <div className="sector-performance-row" key={item.ticker}>
            <label>
              <input type="checkbox" checked={!hidden.includes(item.ticker)} onChange={() => setHidden((current) =>
                current.includes(item.ticker) ? current.filter((ticker) => ticker !== item.ticker) : [...current, item.ticker])} />
              <i className="legend-dot" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
              {item.label} ({item.ticker})
            </label>
            <span>{last.value >= 0 ? '+' : ''}{last.value.toFixed(2)}% <small>({first.date} to {last.date})</small></span>
            {!data.sector ? <button type="button" aria-label={`View ${item.label} industries`}
              onClick={() => setSector(item.ticker)}>View industries</button> : null}
          </div>
        })}
      </div>
    </div> : null}
  </section>
}
