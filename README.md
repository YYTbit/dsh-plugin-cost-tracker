# dsh-plugin-cost-tracker

Token cost tracker for DeepSeek Harness.

## What it does

- Tracks token usage per session
- Calculates costs based on model pricing
- Injects cost awareness into system prompt
- Provides CLI tool for cost estimation

## Install

```sh
dsh plugin --profile your-profile add dsh-plugin-cost-tracker
```

## CLI

```sh
cost --model deepseek-v4 --input 10000 --output 5000
# Model: deepseek-v4
# Input: 10,000 tokens @ $0.27/M
# Output: 5,000 tokens @ $1.10/M
# Cost: $0.01
```

## Supported models

- deepseek-v4, deepseek-v4-flash, deepseek-r1, deepseek-vl2
- gpt-4o, gpt-4o-mini, gpt-5.2
- claude-sonnet-4, claude-opus-4, claude-haiku-4
- gemini-2.5-pro, gemini-2.5-flash

## Configuration

```yaml
- id: cost-tracker
  name: dsh-plugin-cost-tracker
  config:
    defaultModel: deepseek-v4
    budgetWarning: 5.0
    enableInjection: true
```

## License

MIT -- YYTbit
