import { getRequestHeaders } from './auth'
import type { ReviewSectionTitle } from './reviewMessages'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
export const PORTFOLIO_UPDATED_EVENT = 'portfolio:updated'
export const TICKER_BADGES_UPDATED_EVENT = 'ticker-badges:updated'

export function emitPortfolioUpdated() {
  window.dispatchEvent(new Event(PORTFOLIO_UPDATED_EVENT))
}

// ============================================================================
// Enums & Basic Types
// ============================================================================

export type CashTransactionType = 'deposit' | 'withdrawal' | 'interest' | 'fee'
export type StockTransactionType = 'buy' | 'sell' | 'div' | 'exchange'

// ============================================================================
// Cash Types
// ============================================================================

export type CashTransaction = {
  id: string
  userId: string
  type: CashTransactionType
  amount: number
  transactionDate: string
  createdAt?: string
  updatedAt?: string
}

export type CashSummary = {
  deposits: number
  withdrawals: number
  interest: number
  fees: number
  buys: number
  sells: number
  availableCash: number
  costBasis: number
  adjustments: number
}

export type CreateCashInput = {
  type: CashTransactionType
  amount: number
  transactionDate: string
}

// ============================================================================
// Stock & Portfolio Types
// ============================================================================

export type StockTransaction = {
  id: string
  userId: string
  ticker: string
  type: StockTransactionType
  quantity: number | null
  price: number | null
  amount: number | null
  transactionDate: string
  isDeletionLocked?: boolean
  exchangeSourceQuantity?: number
  isExchangeGenerated?: boolean
  isInitialPurchase?: boolean
  createdAt?: string
  updatedAt?: string
}

export type TickerSummary = {
  ticker: string
  totalShares: number
  numberOfLots: number
  costBasis: number
}

export type PortfolioSummary = {
  deposits: number
  withdrawals: number
  interest: number
  fees: number
  buys: number
  sells: number
  availableCash: number
  cashBasis: number
  adjustments: number
  totalStockCostBasis: number
  stockCount: number
  stocks: Array<{
    ticker: string
    totalShares: number
    costBasis: number
    lotCount: number
  }>
}

export type AllocationInput = {
  lotId: string
  quantity: number
}

export type SaleAllocation = {
  lotId: string
  quantity: number
  ticker: string
  sourceType: 'purchase' | 'dividend'
  purchaseDate: string
  unitCost: number
}

export type CreateStockInput = {
  ticker: string
  type: StockTransactionType
  quantity?: number
  price?: number
  amount?: number
  transactionDate: string
  allocations?: AllocationInput[]
  newTicker?: string
  exchangeRate?: number
}

// ============================================================================
// Purchase Lot Types (Source Lots - Auto-Created from Transactions)
// ============================================================================

export type PurchaseLot = {
  id: string
  userId: string
  ticker: string
  transactionId: string
  sourceType: 'purchase' | 'dividend'
  originalQuantity: number
  remainingQuantity: number
  unitCost: number
  purchaseDate: string
  createdAt?: string
  updatedAt?: string
}

// ============================================================================
// Display Lot Types (User-Created Organizational Groupings)
// ============================================================================

export type DisplayLot = {
  id: string
  userId: string
  ticker: string
  lots: number[]
  lotCount: number
  totalQuantity: number
  createdAt: string
  updatedAt: string
}

export type DisplayLotComposition = {
  id: string
  index: number
  quantityAllocated: number
  ticker: string
}

export type CreateDisplayLotInput = {
  quantities: number[]
}

export type SplitDisplayLotInput = {
  index: number
  quantities: number[]
}

export type CreateDisplayLotResponse = {
  id: string
  ticker: string
  lotCount: number
  totalQuantity: number
}

export type CombineDisplayLotsResponse = {
  id: string
  ticker: string
  lotCount: number
  totalQuantity: number
  combinedIndices: number[]
}

export type SplitDisplayLotResponse = {
  id: string
  ticker: string
  lotCount: number
  totalQuantity: number
  splitIndex: number
}

// ============================================================================
// Stock Split Types
// ============================================================================

export type RecordStockSplitResponse = {
  splitId: string
  message: string
  ticker: string
  ratioNumerator: number
  ratioDenominator: number
  multiplier: number
  isActive: boolean
  canActivate: boolean
}

export type ActivateStockSplitResponse = RecordStockSplitResponse

export type StockSplitEvent = {
  id: string
  ticker: string
  ratioNumerator: number
  ratioDenominator: number
  multiplier: number
  splitDate: string
  createdAt?: string
  isActive?: boolean
  canActivate?: boolean
}

export type HistoricalPrice = {
  ticker: string
  priceDate: string
  marketDate: string
  closePrice: number
  source: string
  createdAt?: string
  updatedAt?: string
}

export type CurrentPrice = {
  ticker: string
  price: number
  changePercent: number | null
  source: string
  asOf: string
}

export type CompanyProfile = {
  ticker: string
  companyName: string | null
  sector: string | null
  industry: string | null
  marketCap: number | null
  sizeClassification: string | null
  source: string
}

export type CurrentPricesResponse = {
  source: string
  prices: CurrentPrice[]
  missingTickers: string[]
}

export type SyncHistoricalPricesResponse = {
  source: string
  targetEndDate: string
  requestedDates: string[]
  syncedDates?: string[]
  remainingDates?: number
  tickers: string[]
  storedRows: number
  missingPrices: Array<{ ticker: string; priceDate: string }>
  splitCheckPerformed?: boolean
  splitTickersChecked?: number
  splitsDiscovered?: number
  splitsInserted?: number
}

export type PortfolioComparisonPoint = {
  date: string
  hasCashFlowEvent: boolean
  availableCash: number
  cashCostBasis: number
  stockValue: number
  portfolioValue: number
  initialBuysValue: number
  dowBenchmarkValue: number
  dowBenchmarkShares: number
  nasdaqBenchmarkValue: number
  nasdaqBenchmarkShares: number
  sp500BenchmarkValue: number
  sp500BenchmarkShares: number
  missingTickers: string[]
}

export type PortfolioComparisonResponse = {
  source: string
  points: PortfolioComparisonPoint[]
}

export type PortfolioComparisonAllResponse = PortfolioComparisonResponse

export type UserTargetSettings = {
  basePurchaseSize: number
  saleTargetPercent: number
  buyTargetPercentAtBaseSize: number
  buyTargetPercentBasePlus1: number
  buyTargetPercentBasePlus2: number
  buyTargetPercentBasePlus3OrMore: number
  buyOnDipBuyTargetPercent: number
}

export type SimulationBar = {
  ticker: string
  date: string
  open: number
  high: number
  low: number
  close: number
}

export type SimulationPriceHistory = {
  bars: SimulationBar[]
  marketSplits: Array<{ ticker: string; date: string; multiplier: number }>
  warnings: string[]
}

export async function getSimulationPrices(tickers: string[], startDate: string, endDate: string): Promise<SimulationPriceHistory> {
  return requestApi<SimulationPriceHistory>('/api/simulation/prices', {
    method: 'POST', body: { tickers, startDate, endDate },
  })
}

export type UserProfile = {
  aiInsightsEnabled: boolean
}

export type TickerPreference = {
  ticker: string
  baseSize: number
  buyOnDip: boolean
  buyOnDipPrice: number | null
  buyRestricted: boolean
  buyRestrictedUntil: string | null
  isBuyRestricted: boolean
  restrictionSalePrice: number | null
  note: string | null
  targetBuyPriceOverride: number | null
}

export type UpdateTickerPreferenceInput = {
  baseSize?: number
  buyOnDip: boolean
  buyOnDipPrice?: number | null
  buyRestricted: boolean
  buyRestrictedUntil: string | null
  note?: string | null
  targetBuyPriceOverride?: number | null
}

export type PortfolioInsightFact = {
  id: string
  type: 'concentration' | 'unrealized_loss_lot' | 'missing_price'
  ticker: string
  marketValue?: number
  percentOfEquities?: number
  quantity?: number
  costBasis?: number
  estimatedValue?: number
  unrealizedLoss?: number
  acquisitionDate?: string
  daysHeld?: number
  marketDate?: string | null
  recentAcquisitionCount?: number
}

export type PortfolioInsightsReport = {
  reportId: string
  generatedAt: string
  snapshot: {
    generatedAt: string
    valuationBasis: string
    assumptions?: {
      investmentHorizonYears: number
      riskTolerance: string
      riskAssessmentScope: string
    } | null
    recommendedLotAmount?: {
      lotAmount: number | null
      increment: number
      totalLotsAbovePlusOne: number
      targetWeight: number
      availableCash: number
      totalCost: number
      nextSteps: Array<{ lotAmount: number; totalCost: number; shortfall: number }>
      unpricedTickers: string[]
      holdings: Array<{
        ticker: string
        closePrice: number | null
        displayLotCount: number
        baseSize: number
        weight: number
        lotsNeeded: number
        lotsAbovePlusOne: number
        sharesPerLot: number | null
        costPerLot: number | null
        totalCost: number | null
      }>
    }
    holdingReviewContext?: Array<{
      ticker: string
      displayLotCount: number
      largestDisplayLot: number
      yearlyGainLoss: number | null
      matchesLossReviewFilter: boolean | null
      qualifyingLossLots?: Array<{
        acquisitionDate: string
        quantity: number
        unitCost: number
        closePrice: number
        marketDate: string | null
        costBasis: number
        estimatedValue: number
        estimatedLoss: number
        lossPercent: number
      }>
      lastTrackedAcquisitionDate: string | null
      priorAcquisitionWindowClearsOn: string | null
      daysUntilPriorAcquisitionWindowClears: number | null
      lastTrackedDividendDate: string | null
      nextDeclaredDividendDate: string | null
      daysUntilNextDividend: number | null
      daysSinceLastDividend: number | null
    }>
    holdings: Array<{
      ticker: string
      quantity: number
      costBasis: number
      closePrice: number | null
      marketDate: string | null
      marketValue: number | null
      unrealizedGainLoss: number | null
      companyName: string | null
      sector: string | null
      industry: string | null
      sizeClassification: string | null
      profileUpdatedAt: string | null
      percentOfPricedEquities: number | null
      percentOfPortfolio: number | null
    }>
    lotSaleAssessments?: Array<{
      lotIndex: number
      ticker: string
      sourceType: string
      acquisitionDate: string
      quantity: number
      unitCost: number
      saleDate: string
      closePrice: number | null
      marketDate: string | null
      estimatedLoss: number | null
      priorWindowStartsOn: string
      postSaleWindowEndsOn: string
      status: 'unavailable' | 'no_loss' | 'prior_exposure' | 'no_tracked_prior_exposure'
      unavailableReason: string | null
      potentialAffectedShares: number | null
      potentialDeferredLoss: number | null
      replacementLots: Array<{
        lotIndex: number
        acquisitionDate: string
        sourceType: string
        quantity: number
      }>
    }>
    openLots: Array<{
      ticker: string
      sourceType: string
      acquisitionDate: string
      quantity: number
      unitCost: number
      costBasis: number
      closePrice: number | null
      marketValue: number | null
      unrealizedGainLoss: number | null
      marketDate: string | null
      recentAcquisitionCount: number
    }>
    cash: CashSummary
    totals: {
      holdingCount: number
      openLotCount: number
      equityCostBasis: number
      pricedEquityValue: number
      equityValue: number | null
      portfolioValue: number | null
      unrealizedGainLoss: number | null
      cashPercentOfPortfolio: number | null
    }
    missingPriceTickers: string[]
  }
  facts: PortfolioInsightFact[]
  explanations: Array<{ factId: string; explanation: string }>
  limitations: string[]
}

export type PortfolioInsightsChatTurn = {
  role: 'user' | 'assistant'
  content: string
}

export type PortfolioReview = Pick<PortfolioInsightsReport, 'generatedAt' | 'snapshot' | 'facts' | 'limitations'>

export type AppMessage = {
  id: string
  type: 'buy-target-hit' | 'sell-target-hit' | 'ai-chat'
  ticker: string | null
  targetPrice: number | null
  triggerPrice: number | null
  body: string
  isRead: boolean
  readAt: string | null
  createdAt: string
}

export type PushSubscriptionPayload = {
  endpoint: string
  keys: {
    p256dh: string
    auth: string
  }
}

export type PushNotificationConfig = {
  available: boolean
  publicKey: string | null
  subscriptionCount: number
}

// ============================================================================
// Internal Request Helpers
// ============================================================================

type RequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

type RequestOptions = {
  method?: RequestMethod
  body?: unknown
  signal?: AbortSignal
}

function getDefaultHeaders() {
  return {
    'Content-Type': 'application/json',
  }
}

async function requestApi<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal } = options
  const authHeaders = await getRequestHeaders()

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...getDefaultHeaders(),
      ...authHeaders,
    },
    body: body == null ? undefined : JSON.stringify(body),
    signal,
  })

  if (!response.ok) {
    let details = ''
    try {
      const errorPayload = (await response.json()) as { error?: string }
      details = errorPayload.error ? `: ${errorPayload.error}` : ''
    } catch {
      details = ''
    }

    throw new Error(`Request failed (${response.status})${details}`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

// ============================================================================
// Cash API
// ============================================================================

// ============================================================================
// Cash API
// ============================================================================

export type SectorPerformance = {
  startDate: string
  endDate: string
  sector: { ticker: string; label: string } | null
  series: Array<{ ticker: string; label: string; points: Array<{ date: string; value: number }> }>
  unavailable: string[]
}

export async function getSectorPerformance(sector?: string): Promise<SectorPerformance> {
  return requestApi<SectorPerformance>(`/api/sector-performance${sector ? `?sector=${encodeURIComponent(sector)}` : ''}`)
}

export async function getPortfolioSummary(): Promise<PortfolioSummary> {
  return requestApi<PortfolioSummary>('/api/stocks/portfolio/summary')
}

export async function getMessages(unreadOnly = false): Promise<AppMessage[]> {
  return requestApi<AppMessage[]>(`/api/messages${unreadOnly ? '?unreadOnly=true' : ''}`)
}

export async function saveAiChatMessage(question: string, answer: string): Promise<AppMessage> {
  return requestApi<AppMessage>('/api/messages/ai-chat', {
    method: 'POST',
    body: { question, answer },
  })
}

export async function saveReviewSection(title: ReviewSectionTitle, content: string): Promise<AppMessage> {
  return requestApi<AppMessage>('/api/messages/review-section', {
    method: 'POST', body: { title, content },
  })
}

export async function getUnreadMessageCount(): Promise<number> {
  const result = await requestApi<{ count: number }>('/api/messages/unread-count')
  return result.count
}

export async function openMessage(id: string): Promise<AppMessage> {
  return requestApi<AppMessage>(`/api/messages/${encodeURIComponent(id)}`)
}

export async function markSelectedMessagesRead(ids: string[]): Promise<number> {
  const result = await requestApi<{ updated: number }>('/api/messages/read-selected', {
    method: 'POST',
    body: { ids },
  })
  return result.updated
}

export async function deleteMessages(ids: string[]): Promise<number> {
  const result = await requestApi<{ deleted: number }>('/api/messages', {
    method: 'DELETE',
    body: { ids },
  })
  return result.deleted
}

export async function getPushNotificationConfig(): Promise<PushNotificationConfig> {
  return requestApi<PushNotificationConfig>('/api/push/config')
}

export async function sendTestPushNotification(): Promise<number> {
  const result = await requestApi<{ sent: number }>('/api/push/test', { method: 'POST' })
  return result.sent
}

export async function savePushSubscription(subscription: PushSubscriptionPayload): Promise<void> {
  await requestApi<{ enabled: boolean }>('/api/push/subscription', {
    method: 'POST',
    body: subscription,
  })
}

export async function deletePushSubscription(subscription: PushSubscriptionPayload): Promise<void> {
  await requestApi<{ enabled: boolean }>('/api/push/subscription', {
    method: 'DELETE',
    body: subscription,
  })
}

export async function getCashTransactions(): Promise<CashTransaction[]> {
  return requestApi<CashTransaction[]>('/api/cash')
}

export async function getCashSummary(): Promise<CashSummary> {
  return requestApi<CashSummary>('/api/cash/summary')
}

export async function createCashTransaction(payload: CreateCashInput): Promise<CashTransaction> {
  return requestApi<CashTransaction>('/api/cash', {
    method: 'POST',
    body: payload,
  })
}

export async function deleteCashTransaction(id: string): Promise<void> {
  return requestApi<void>(`/api/cash/${id}`, { method: 'DELETE' })
}

// ============================================================================
// Stock Transactions API
// ============================================================================

export async function getStockTransactions(): Promise<StockTransaction[]> {
  return requestApi<StockTransaction[]>('/api/stocks')
}

export async function getStockTransactionsByTicker(ticker: string): Promise<StockTransaction[]> {
  return requestApi<StockTransaction[]>(`/api/stocks/${encodeURIComponent(ticker)}`)
}

export async function getStockSummaryByTicker(ticker: string): Promise<TickerSummary> {
  return requestApi<TickerSummary>(`/api/stocks/${encodeURIComponent(ticker)}/summary`)
}

export async function getStockProfileByTicker(ticker: string): Promise<CompanyProfile> {
  return requestApi<CompanyProfile>(`/api/stocks/${encodeURIComponent(ticker)}/profile`)
}

export async function createStockTransaction(payload: CreateStockInput): Promise<StockTransaction> {
  return requestApi<StockTransaction>('/api/stocks', {
    method: 'POST',
    body: payload,
  })
}

export async function deleteStockTransaction(id: string): Promise<void> {
  return requestApi<void>(`/api/stocks/${id}`, { method: 'DELETE' })
}

export type WatchlistItem = { id: string; ticker: string; startDate: string }
export type WatchlistPrice = { date: string; close: number }

export async function getWatchlist(): Promise<WatchlistItem[]> {
  return requestApi<WatchlistItem[]>('/api/watchlist')
}

export async function addWatchlistItem(ticker: string, startDate: string): Promise<WatchlistItem> {
  return requestApi<WatchlistItem>('/api/watchlist', { method: 'POST', body: { ticker, startDate } })
}

export async function removeWatchlistItem(id: string): Promise<void> {
  return requestApi<void>(`/api/watchlist/${id}`, { method: 'DELETE' })
}

export async function getWatchlistPrices(id: string, signal?: AbortSignal): Promise<WatchlistPrice[]> {
  return requestApi<WatchlistPrice[]>(`/api/watchlist/${id}/prices`, { signal })
}

export async function updateStockTransactionDate(id: string, transactionDate: string, expectedTransactionDate: string): Promise<{ id: string; transactionDate: string }> {
  return requestApi<{ id: string; transactionDate: string }>(`/api/stocks/${id}/date`, {
    method: 'PATCH',
    body: { transactionDate, expectedTransactionDate },
  })
}

export async function setInitialPurchaseFlag(id: string, isInitialPurchase: boolean): Promise<{ id: string; isInitialPurchase: boolean }> {
  return requestApi<{ id: string; isInitialPurchase: boolean }>(`/api/stocks/${id}/initial-purchase`, {
    method: 'PUT',
    body: { isInitialPurchase },
  })
}

export async function getSaleAllocations(transactionId: string): Promise<SaleAllocation[]> {
  return requestApi<SaleAllocation[]>(`/api/stocks/${transactionId}/allocations`)
}

export async function getSaleAllocationsByTransactionIds(transactionIds: string[]): Promise<Record<string, SaleAllocation[]>> {
  if (transactionIds.length === 0) {
    return {}
  }

  return requestApi<Record<string, SaleAllocation[]>>('/api/stocks/allocations/batch', {
    method: 'POST',
    body: { transactionIds },
  })
}

export async function recordStockSplit(
  ticker: string,
  numerator: number,
  denominator: number,
  splitDate?: string
): Promise<RecordStockSplitResponse> {
  return requestApi<RecordStockSplitResponse>(`/api/lots/ticker/${encodeURIComponent(ticker)}/split`, {
    method: 'POST',
    body: {
      ratioNumerator: numerator,
      ratioDenominator: denominator,
      splitDate,
    },
  })
}

export async function getStockSplitsByTicker(ticker: string): Promise<StockSplitEvent[]> {
  return requestApi<StockSplitEvent[]>(`/api/lots/ticker/${encodeURIComponent(ticker)}/splits`)
}

export async function getAllStockSplits(): Promise<StockSplitEvent[]> {
  return requestApi<StockSplitEvent[]>('/api/lots/splits')
}

export async function getCurrentPrices(tickers: string[]): Promise<CurrentPricesResponse> {
  return requestApi<CurrentPricesResponse>('/api/stocks/current-prices', {
    method: 'POST',
    body: { tickers },
  })
}

export async function activateStockSplit(splitId: string): Promise<ActivateStockSplitResponse> {
  return requestApi<ActivateStockSplitResponse>(`/api/lots/splits/${encodeURIComponent(splitId)}/activate`, {
    method: 'POST',
  })
}

export async function syncHistoricalPricesByYear(year: number): Promise<SyncHistoricalPricesResponse> {
  return requestApi<SyncHistoricalPricesResponse>(`/api/stocks/historical-prices/sync-year?year=${encodeURIComponent(String(year))}`, {
    method: 'POST',
  })
}

export async function getHistoricalPrices(
  startDate = '2021-01-01',
  endDate = '2021-12-31',
  tickers: string[] = [],
  includePriorClose = false,
  signal?: AbortSignal
): Promise<HistoricalPrice[]> {
  const tickerQuery = tickers.length > 0
    ? `&tickers=${encodeURIComponent(tickers.join(','))}`
    : ''

  return requestApi<HistoricalPrice[]>(
    `/api/stocks/historical-prices?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}${tickerQuery}${includePriorClose ? '&includePriorClose=true' : ''}`,
    { signal }
  )
}

export async function getPortfolioComparisonAll(signal?: AbortSignal): Promise<PortfolioComparisonAllResponse> {
  return requestApi<PortfolioComparisonAllResponse>('/api/stocks/portfolio/comparison-all', { signal })
}

export async function getPortfolioComparisonByYear(year: number, signal?: AbortSignal): Promise<PortfolioComparisonResponse> {
  return requestApi<PortfolioComparisonResponse>(`/api/stocks/historical-prices?year=${encodeURIComponent(String(year))}`, { signal })
}

export async function getUserTargetSettings(): Promise<UserTargetSettings> {
  return requestApi<UserTargetSettings>('/api/user-settings/targets')
}

export async function getUserProfile(): Promise<UserProfile> {
  return requestApi<UserProfile>('/api/user-settings/profile')
}

export async function updateUserTargetSettings(payload: UserTargetSettings): Promise<UserTargetSettings> {
  const settings = await requestApi<UserTargetSettings>('/api/user-settings/targets', {
    method: 'PUT',
    body: payload,
  })
  window.dispatchEvent(new Event(TICKER_BADGES_UPDATED_EVENT))
  return settings
}

export async function getTickerPreferences(): Promise<TickerPreference[]> {
  return requestApi<TickerPreference[]>('/api/ticker-preferences')
}

export async function getTickerPreference(ticker: string): Promise<TickerPreference> {
  return requestApi<TickerPreference>(`/api/ticker-preferences/${encodeURIComponent(ticker)}`)
}

export async function updateTickerPreference(
  ticker: string,
  payload: UpdateTickerPreferenceInput
): Promise<TickerPreference> {
  const preference = await requestApi<TickerPreference>(`/api/ticker-preferences/${encodeURIComponent(ticker)}`, {
    method: 'PUT',
    body: payload,
  })
  window.dispatchEvent(new Event(TICKER_BADGES_UPDATED_EVENT))
  return preference
}

export async function generatePortfolioInsights(): Promise<PortfolioInsightsReport> {
  return requestApi<PortfolioInsightsReport>('/api/portfolio-insights', { method: 'POST' })
}

export async function getPortfolioReview(): Promise<PortfolioReview> {
  return requestApi<PortfolioReview>('/api/portfolio-review')
}

export async function getAiAvailability(): Promise<{ available: boolean; reason?: string }> {
  return requestApi<{ available: boolean; reason?: string }>('/api/portfolio-insights/status')
}

export async function getAiAssumptions(): Promise<boolean> {
  const result = await requestApi<{ assumptions: unknown | null }>('/api/user-settings/ai-assumptions')
  return result.assumptions !== null
}

export async function setAiAssumptions(enabled: boolean): Promise<boolean> {
  const result = await requestApi<{ assumptions: unknown | null }>('/api/user-settings/ai-assumptions', {
    method: 'PUT', body: { enabled },
  })
  return result.assumptions !== null
}

export async function askPortfolioInsights(
  reportId: string | undefined,
  question: string,
  history: PortfolioInsightsChatTurn[]
): Promise<string> {
  const response = await requestApi<{ answer: string }>('/api/portfolio-insights/chat', {
    method: 'POST',
    body: { reportId, question, history },
  })
  return response.answer
}

// ============================================================================
// Purchase Lot API (Source Lots - Auto-Created from Transactions)
// ============================================================================

export async function getPurchaseLots(): Promise<PurchaseLot[]> {
  return requestApi<PurchaseLot[]>('/api/lots')
}

export async function getPurchaseLotsByTicker(ticker: string): Promise<PurchaseLot[]> {
  return requestApi<PurchaseLot[]>(`/api/lots/${encodeURIComponent(ticker)}`)
}

export async function getOpenPurchaseLots(ticker: string, asOfDate?: string): Promise<PurchaseLot[]> {
  const query = asOfDate ? `?asOfDate=${encodeURIComponent(asOfDate)}` : ''
  return requestApi<PurchaseLot[]>(`/api/lots/${encodeURIComponent(ticker)}/open${query}`)
}

// ============================================================================
// Display Lot API (User-Created Organizational Groupings)
// ============================================================================

export async function getDisplayLots(): Promise<DisplayLot[]> {
  return requestApi<DisplayLot[]>('/api/display-lots')
}

export async function getDisplayLotsByTicker(ticker: string): Promise<DisplayLot[]> {
  return requestApi<DisplayLot[]>(`/api/display-lots/ticker/${encodeURIComponent(ticker)}`)
}

export async function getDisplayLotComposition(displayLotId: string): Promise<DisplayLotComposition[]> {
  return requestApi<DisplayLotComposition[]>(`/api/display-lots/${displayLotId}/composition`)
}

export async function createDisplayLot(
  ticker: string,
  payload: CreateDisplayLotInput
): Promise<CreateDisplayLotResponse> {
  return requestApi<CreateDisplayLotResponse>(`/api/display-lots/${encodeURIComponent(ticker)}`, {
    method: 'POST',
    body: payload,
  })
}

export async function combineDisplayLots(
  displayLotId: string,
  indices: number[]
): Promise<CombineDisplayLotsResponse> {
  return requestApi<CombineDisplayLotsResponse>(`/api/display-lots/${displayLotId}/combine`, {
    method: 'POST',
    body: { indices },
  })
}

export async function splitDisplayLot(
  displayLotId: string,
  payload: SplitDisplayLotInput
): Promise<SplitDisplayLotResponse> {
  return requestApi<SplitDisplayLotResponse>(`/api/display-lots/${displayLotId}/split`, {
    method: 'POST',
    body: payload,
  })
}

export async function deleteDisplayLot(displayLotId: string): Promise<void> {
  return requestApi<void>(`/api/display-lots/${displayLotId}`, {
    method: 'DELETE',
    body: { index: 0 },
  })
}

export async function deleteDisplayLotIndex(displayLotId: string, index: number): Promise<void> {
  return requestApi<void>(`/api/display-lots/${displayLotId}`, {
    method: 'DELETE',
    body: { index },
  })
}
