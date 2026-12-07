import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SectorPerformanceChart } from './SectorPerformancePage'

const series = [
  { ticker: 'XLK', label: 'Information Technology', points: [{ date: '2026-01-01', value: 0 }, { date: '2026-07-01', value: 15 }] },
  { ticker: 'XLE', label: 'Energy', points: [{ date: '2026-01-01', value: 0 }, { date: '2026-07-01', value: -10 }] },
]

describe('sector performance chart', () => {
  it('plots visible ETF series on a shared percentage scale', () => {
    const html = renderToStaticMarkup(createElement(SectorPerformanceChart, { series, hidden: ['XLE'] }))
    expect(html).toContain('Information Technology (XLK)')
    expect(html).not.toContain('Energy (XLE)')
    expect(html).toContain('2026-01-01')
    expect(html).toContain('2026-07-01')
  })

  it('shows an empty state when all series are hidden', () => {
    const html = renderToStaticMarkup(createElement(SectorPerformanceChart, { series, hidden: ['XLK', 'XLE'] }))
    expect(html).toContain('Select at least one ETF')
  })
})
