/**
 * Model pricing database.
 * Prices are per 1M tokens (input/output).
 * @module dsh-plugin-cost-tracker/pricing
 */

export interface ModelPricing {
  input: number   // USD per 1M input tokens
  output: number  // USD per 1M output tokens
}

/** Known model pricing (USD per 1M tokens). */
const PRICING: Record<string, ModelPricing> = {
  'deepseek-v4': { input: 0.27, output: 1.10 },
  'deepseek-v4-flash': { input: 0.07, output: 0.28 },
  'deepseek-v3': { input: 0.27, output: 1.10 },
  'deepseek-r1': { input: 0.55, output: 2.19 },
  'deepseek-vl2': { input: 0.27, output: 1.10 },
  'gpt-4o': { input: 2.50, output: 10.00 },
  'gpt-4o-mini': { input: 0.15, output: 0.60 },
  'gpt-4-turbo': { input: 10.00, output: 30.00 },
  'gpt-5.2': { input: 2.50, output: 10.00 },
  'claude-sonnet-4': { input: 3.00, output: 15.00 },
  'claude-opus-4': { input: 15.00, output: 75.00 },
  'claude-haiku-4': { input: 0.25, output: 1.25 },
  'gemini-2.5-pro': { input: 1.25, output: 10.00 },
  'gemini-2.5-flash': { input: 0.15, output: 0.60 },
}

/** Get pricing for a model. Returns null if unknown. */
export function getModelPricing(model: string): ModelPricing | null {
  const normalized = model.toLowerCase().trim()
  // Exact match
  if (PRICING[normalized]) return PRICING[normalized]
  // Prefix match
  for (const [key, pricing] of Object.entries(PRICING)) {
    if (normalized.startsWith(key) || key.startsWith(normalized)) return pricing
  }
  return null
}

/** Calculate cost in USD. */
export function calculateCost(
  pricing: ModelPricing,
  inputTokens: number,
  outputTokens: number,
): number {
  return (inputTokens / 1_000_000) * pricing.input
    + (outputTokens / 1_000_000) * pricing.output
}

/** Format USD amount. */
export function formatUSD(amount: number): string {
  if (amount < 0.01) return '<$0.01'
  return '$' + amount.toFixed(2)
}
