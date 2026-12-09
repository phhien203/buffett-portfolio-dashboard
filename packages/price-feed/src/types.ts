/** Latest price per ticker, in USD. */
export type Prices = Record<string, number>

export interface PriceTick {
  prices: Prices
  at: Date
}

/**
 * Anything that pushes prices: the simulation today, a WebSocket provider
 * later. The UI only depends on this interface.
 */
export interface PriceFeed {
  /** Starts delivering ticks; returns an unsubscribe function. */
  subscribe: (onTick: (tick: PriceTick) => void) => () => void
}

/** Returns a number in [0, 1). Injectable so tests are deterministic. */
export type RandomSource = () => number
