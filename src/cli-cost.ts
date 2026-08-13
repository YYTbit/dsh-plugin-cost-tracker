#!/usr/bin/env node
/**
 * cost — token cost tracker CLI.
 *
 * Usage:
 *   cost                      Show session cost summary
 *   cost --model <model>      Estimate cost for a model
 *   cost --input N --output N Estimate cost for token counts
 */

import { getModelPricing, calculateCost, formatUSD } from './pricing.js'

const args = process.argv.slice(2)

function parseArgs(): { model?: string; input?: number; output?: number } {
  const result: { model?: string; input?: number; output?: number } = {}
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--model' && args[i + 1]) result.model = args[++i]
    if (args[i] === '--input' && args[i + 1]) result.input = parseInt(args[++i])
    if (args[i] === '--output' && args[i + 1]) result.output = parseInt(args[++i])
  }
  return result
}

const opts = parseArgs()

if (opts.model && opts.input !== undefined && opts.output !== undefined) {
  const pricing = getModelPricing(opts.model)
  if (!pricing) {
    console.error(`Unknown model: ${opts.model}`)
    console.error('Known models: deepseek-v4, deepseek-v4-flash, gpt-4o, claude-sonnet-4, ...')
    process.exit(1)
  }
  const cost = calculateCost(pricing, opts.input, opts.output)
  console.log(`Model: ${opts.model}`)
  console.log(`Input: ${opts.input.toLocaleString()} tokens @ $${pricing.input}/M`)
  console.log(`Output: ${opts.output.toLocaleString()} tokens @ $${pricing.output}/M`)
  console.log(`Cost: ${formatUSD(cost)}`)
} else if (opts.model) {
  const pricing = getModelPricing(opts.model)
  if (!pricing) {
    console.error(`Unknown model: ${opts.model}`)
    process.exit(1)
  }
  console.log(`${opts.model}: input $${pricing.input}/M, output $${pricing.output}/M`)
} else {
  console.log('Usage:')
  console.log('  cost --model <model> --input <tokens> --output <tokens>')
  console.log('  cost --model <model>')
  console.log('')
  console.log('Known models:')
  console.log('  deepseek-v4, deepseek-v4-flash, deepseek-r1, deepseek-vl2')
  console.log('  gpt-4o, gpt-4o-mini, gpt-5.2')
  console.log('  claude-sonnet-4, claude-opus-4, claude-haiku-4')
  console.log('  gemini-2.5-pro, gemini-2.5-flash')
}
