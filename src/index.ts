/**
 * Cost Tracker Plugin for DeepSeek Harness.
 *
 * Tracks token usage and calculates costs per session.
 * Injects cost awareness into the system prompt.
 *
 * @module dsh-plugin-cost-tracker
 */

import { homedir } from 'node:os'
import { join } from 'node:path'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { getModelPricing, calculateCost, formatUSD } from './pricing.js'

export const name = 'cost-tracker'
export const inject: string[] = []

export interface Config {
  /** Path to cost log directory. Defaults to $DSH_HOME/costs. */
  costPath?: string
  /** Default model for cost estimation. */
  defaultModel?: string
  /** Enable system prompt injection. Default: true. */
  enableInjection?: boolean
  /** Budget warning threshold in USD. Default: 5.0. */
  budgetWarning?: number
}

export function apply(ctx: any, config: Config = {}): void {
  const costPath = config.costPath ?? join(homedir(), '.dsh', 'costs')
  const defaultModel = config.defaultModel ?? 'deepseek-v4'
  const enableInjection = config.enableInjection !== false
  const budgetWarning = config.budgetWarning ?? 5.0

  // Inject cost awareness into system prompt
  if (enableInjection && ctx.systemPrompt?.context) {
    ctx.systemPrompt.context({
      name: 'cost-tracker:context',
      order: 135,
      text: async () => {
        try {
          const pricing = getModelPricing(defaultModel)
          if (!pricing) return ''

          const lines = [
            '# Cost Awareness',
            `Current model: ${defaultModel}`,
            `Pricing: input $${pricing.input}/M tokens, output $${pricing.output}/M tokens`,
            `Budget warning: ${formatUSD(budgetWarning)}`,
            '',
            'Token usage directly affects cost. Be concise when possible.',
            'Long tool outputs and verbose responses increase cost.',
          ]
          return lines.join('\n')
        } catch {
          return ''
        }
      },
    })
  }

  // Register shell environment for cost tracking
  if (ctx.shellEnv?.register) {
    ctx.shellEnv.register({
      name: 'cost-tracker',
      variables: {
        'DSH_COST_MODEL': { description: 'Current model name for cost calculation' },
        'DSH_COST_PATH': { description: 'Path to cost log directory' },
      },
      resolve() {
        return {
          'DSH_COST_MODEL': defaultModel,
          'DSH_COST_PATH': costPath,
        }
      },
    })
  }
}

export { getModelPricing, calculateCost, formatUSD } from './pricing.js'
export default { name, inject, apply }
