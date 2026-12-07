import { Router } from 'express';
import YahooFinance from 'yahoo-finance2';

const router = Router();
const yahoo = new YahooFinance();
const DAY = 86400000;

type Proxy = { ticker: string; label: string };
type Sector = Proxy & { industries: Proxy[] };

// These are ETFs, not GICS index series. Some industry themes include non-US stocks.
const sectors: Sector[] = [
  { ticker: 'XLE', label: 'Energy', industries: [
    { ticker: 'XOP', label: 'Oil & gas exploration and production' },
    { ticker: 'OIH', label: 'Oil services' },
    { ticker: 'AMLP', label: 'Energy infrastructure MLPs' },
  ] },
  { ticker: 'XLB', label: 'Materials', industries: [
    { ticker: 'XME', label: 'Metals & mining' },
    { ticker: 'GDX', label: 'Gold miners' },
    { ticker: 'SLX', label: 'Steel' },
  ] },
  { ticker: 'XLI', label: 'Industrials', industries: [
    { ticker: 'ITA', label: 'Aerospace & defense' },
    { ticker: 'IYT', label: 'Transportation' },
    { ticker: 'PAVE', label: 'Infrastructure development' },
  ] },
  { ticker: 'XLY', label: 'Consumer Discretionary', industries: [
    { ticker: 'XRT', label: 'Retail' },
    { ticker: 'XHB', label: 'Homebuilders' },
    { ticker: 'CARZ', label: 'Future vehicles & technology' },
  ] },
  { ticker: 'XLP', label: 'Consumer Staples', industries: [
    { ticker: 'PBJ', label: 'Food & beverage' },
    { ticker: 'KXI', label: 'Global consumer staples' },
  ] },
  { ticker: 'XLV', label: 'Health Care', industries: [
    { ticker: 'XBI', label: 'Biotechnology' },
    { ticker: 'IHI', label: 'Medical devices' },
    { ticker: 'XPH', label: 'Pharmaceuticals' },
  ] },
  { ticker: 'XLF', label: 'Financials', industries: [
    { ticker: 'KBE', label: 'Banks' },
    { ticker: 'KIE', label: 'Insurance' },
    { ticker: 'IAI', label: 'Broker-dealers & securities exchanges' },
  ] },
  { ticker: 'XLK', label: 'Information Technology', industries: [
    { ticker: 'IGV', label: 'Software' },
    { ticker: 'SMH', label: 'Semiconductors' },
    { ticker: 'SKYY', label: 'Cloud computing' },
  ] },
  { ticker: 'XLC', label: 'Communication Services', industries: [
    { ticker: 'IYZ', label: 'Telecommunications' },
    { ticker: 'SOCL', label: 'Social media' },
  ] },
  { ticker: 'XLU', label: 'Utilities', industries: [
    { ticker: 'PHO', label: 'Water resources' },
    { ticker: 'GRID', label: 'Smart grid infrastructure' },
    { ticker: 'ICLN', label: 'Global clean energy' },
  ] },
  { ticker: 'XLRE', label: 'Real Estate', industries: [
    { ticker: 'INDS', label: 'Industrial real estate' },
    { ticker: 'REZ', label: 'Residential & multisector real estate' },
    { ticker: 'SRVR', label: 'Data & infrastructure real estate' },
  ] },
];

function marketDate(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const value = (type: string) => parts.find((part) => part.type === type)?.value;
  return `${value('year')}-${value('month')}-${value('day')}`;
}

export function sixMonthsBefore(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  const first = new Date(Date.UTC(year, month - 1 - 6, 1));
  const lastDay = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  first.setUTCDate(Math.min(day, lastDay));
  return first.toISOString().slice(0, 10);
}

router.get('/', async (req, res) => {
  const sectorCode = req.query.sector;
  if (sectorCode != null && (typeof sectorCode !== 'string' || !sectors.some((sector) => sector.ticker === sectorCode))) {
    return res.status(400).json({ error: 'Unknown sector.' });
  }
  const sector = sectors.find((item) => item.ticker === sectorCode);
  const proxies: Proxy[] = sector ? sector.industries : sectors;
  const endDate = marketDate(new Date());
  const startDate = sixMonthsBefore(endDate);
  const period2 = new Date(Date.parse(`${endDate}T00:00:00Z`) + DAY);
  const results: Array<{ ticker: string; label: string; points: Array<{ date: string; value: number }> } | null> = [];
  const unavailable: string[] = [];

  // Limit provider concurrency; loading a sector never fetches other sectors' industries.
  for (let offset = 0; offset < proxies.length; offset += 4) {
    const batch = await Promise.all(proxies.slice(offset, offset + 4).map(async (proxy) => {
      try {
        const chart = await yahoo.chart(proxy.ticker, { period1: startDate, period2, interval: '1d' });
        if (chart.meta.currency !== 'USD') throw new Error('Unsupported currency');
        const prices = chart.quotes
          .map((quote) => ({ date: marketDate(quote.date), price: quote.adjclose }))
          .filter((quote): quote is { date: string; price: number } =>
            quote.date >= startDate && quote.date <= endDate
            && typeof quote.price === 'number' && Number.isFinite(quote.price) && quote.price > 0)
          .sort((a, b) => a.date.localeCompare(b.date));
        if (prices.length < 100 || Date.parse(prices[0].date) - Date.parse(startDate) > 7 * DAY
          || Date.parse(endDate) - Date.parse(prices[prices.length - 1].date) > 7 * DAY
          || prices.some((price, index) => index > 0 && Date.parse(price.date) - Date.parse(prices[index - 1].date) > 7 * DAY)) {
          throw new Error('Insufficient six-month adjusted price history');
        }
        const base = prices[0].price;
        return { ticker: proxy.ticker, label: proxy.label,
          points: prices.map(({ date, price }) => ({ date, value: (price / base - 1) * 100 })) };
      } catch (error) {
        console.error(`[sector-performance] ${proxy.ticker}:`, error);
        unavailable.push(proxy.ticker);
        return null;
      }
    }));
    results.push(...batch);
  }

  const series = results.filter((result): result is NonNullable<typeof result> => result !== null);
  if (!series.length) return res.status(502).json({ error: 'Unable to load six-month ETF performance from Yahoo Finance.' });
  return res.json({ startDate, endDate, sector: sector ? { ticker: sector.ticker, label: sector.label } : null,
    series, unavailable });
});

export default router;
