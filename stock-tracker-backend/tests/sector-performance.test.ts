import express from 'express';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import router, { sixMonthsBefore } from '../src/routes/sector-performance.js';

const mocks = vi.hoisted(() => ({ chart: vi.fn() }));
vi.mock('yahoo-finance2', () => ({ default: class { chart = mocks.chart; } }));

const app = express();
app.use('/sector-performance', router);

function history() {
  const quotes: Array<{ date: Date; adjclose: number }> = [];
  for (let time = Date.parse('2026-01-30T15:00:00Z'); time <= Date.parse('2026-07-31T15:00:00Z'); time += 86400000) {
    const date = new Date(time);
    if (date.getUTCDay() !== 0 && date.getUTCDay() !== 6) quotes.push({ date, adjclose: 100 + quotes.length });
  }
  return { meta: { currency: 'USD' }, quotes };
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-07-31T18:00:00Z'));
  mocks.chart.mockReset();
  mocks.chart.mockResolvedValue(history());
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe('sector ETF performance', () => {
  it('uses calendar months with end-of-month clamping', () => {
    expect(sixMonthsBefore('2026-08-31')).toBe('2026-02-28');
    expect(sixMonthsBefore('2026-07-31')).toBe('2026-01-31');
  });

  it('returns all eleven sector proxies normalized to the first adjusted close in the period', async () => {
    const response = await request(app).get('/sector-performance').expect(200);
    expect(response.body.series).toHaveLength(11);
    expect(response.body.startDate).toBe('2026-01-31');
    expect(response.body.sector).toBeNull();
    expect(response.body.series[0].points[0]).toEqual({ date: '2026-02-02', value: 0 });
    expect(response.body.series[0].points.at(-1).value).toBeCloseTo((230 / 101 - 1) * 100);
    expect(mocks.chart).toHaveBeenCalledWith('XLE', expect.objectContaining({ period1: '2026-01-31', interval: '1d' }));
  });

  it('loads only the requested sector’s industry proxies and rejects unknown sectors', async () => {
    const response = await request(app).get('/sector-performance?sector=XLK').expect(200);
    expect(response.body.sector.label).toBe('Information Technology');
    expect(response.body.series.map((series: { ticker: string }) => series.ticker)).toEqual(['IGV', 'SMH', 'SKYY']);
    expect(mocks.chart).toHaveBeenCalledTimes(3);
    await request(app).get('/sector-performance?sector=INVALID').expect(400);
    expect(mocks.chart).toHaveBeenCalledTimes(3);
  });

  it('reports individual provider failures and incomplete histories without plotting them', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.chart.mockImplementation(async (ticker: string) => {
      if (ticker === 'IGV') throw new Error('Provider failed');
      if (ticker === 'SMH') return { meta: { currency: 'USD' }, quotes: history().quotes.slice(0, 3) };
      return history();
    });
    const response = await request(app).get('/sector-performance?sector=XLK').expect(200);
    expect(response.body.unavailable.sort()).toEqual(['IGV', 'SMH']);
    expect(response.body.series.map((series: { ticker: string }) => series.ticker)).toEqual(['SKYY']);
  });

  it('reports an error when no proxy has usable history', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.chart.mockRejectedValue(new Error('Provider failed'));
    const response = await request(app).get('/sector-performance?sector=XLK').expect(502);
    expect(response.body.error).toContain('Unable to load');
  });

  it('rejects a history with a long missing interval even when the start and end are present', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const data = history();
    data.quotes = data.quotes.filter((quote) => quote.date < new Date('2026-04-01') || quote.date > new Date('2026-04-15'));
    mocks.chart.mockResolvedValue(data);
    await request(app).get('/sector-performance?sector=XLK').expect(502);
  });
});
