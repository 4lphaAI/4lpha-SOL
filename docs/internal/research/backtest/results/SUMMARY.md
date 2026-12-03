# Funding Carry backtest

Generated 2026-12-03T03:43:22.355Z. Capital $10000, 90% deployed (spot = short), perp taker 3.5 bps, builder 0 bps, Jupiter slippage per coin, daily rebalance band 10%. Rules mode: enter when 7-day avg funding > 5%/yr, exit when 7-day avg < 0% after 7 days, or when 24h avg < -30% at once.
Sources: Hyperliquid public API (hourly funding, daily candles) as a long-history proxy; Phoenix public API (hourly funding) for the venue itself. Prices are daily closes. Backtest, not live results.

| Coin | Funding source | Mode | Period | APR | Max DD | Time in market | Worst month | Negative months | By year |
|---|---|---|---|---|---|---|---|---|---|
| SOL | hyperliquid | always | 2023-05-12 to 2026-12-03 | 10.5% | 3.2% | 100.0% | 2023-06 (-1.7%) | 13/44 | 2023: 6.2%, 2024: 28.6%, 2025: 4.3%, 2026: 0.4% |
| SOL | hyperliquid | rules | 2023-05-12 to 2026-12-03 | 11.3% | 1.9% | 68.9% | 2023-10 (-1.7%) | 13/44 | 2023: 9.6%, 2024: 27.6%, 2025: 3.4%, 2026: 1.3% |
| SOL | phoenix | always | 2025-11-18 to 2026-11-20 | 1.3% | 1.5% | 100.0% | 2026-02 (-1.0%) | 4/13 | 2025: 0.0%, 2026: 1.3% |
| SOL | phoenix | rules | 2025-11-18 to 2026-11-20 | 1.3% | 0.6% | 36.1% | 2026-04 (-0.3%) | 4/13 | 2025: -0.2%, 2026: 1.5% |
| BTC | hyperliquid | always | 2023-05-12 to 2026-12-03 | 12.6% | 1.0% | 100.0% | 2023-05 (-0.9%) | 4/44 | 2023: 7.7%, 2024: 23.7%, 2025: 9.7%, 2026: 4.3% |
| BTC | hyperliquid | rules | 2023-05-12 to 2026-12-03 | 11.0% | 3.4% | 87.5% | 2026-04 (-1.0%) | 8/44 | 2023: 8.3%, 2024: 22.9%, 2025: 8.3%, 2026: 0.5% |
| BTC | phoenix | always | 2025-11-18 to 2026-11-21 | -1.6% | 2.5% | 100.0% | 2026-02 (-0.7%) | 6/13 | 2025: -0.2%, 2026: -1.4% |
| BTC | phoenix | rules | 2025-11-18 to 2026-11-21 | -1.0% | 1.5% | 21.0% | 2026-07 (-0.3%) | 6/13 | 2025: -0.1%, 2026: -0.8% |
| ETH | hyperliquid | always | 2023-05-12 to 2026-12-03 | 12.8% | 0.8% | 100.0% | 2023-05 (-0.9%) | 4/44 | 2023: 12.1%, 2024: 21.7%, 2025: 7.5%, 2026: 4.6% |
| ETH | hyperliquid | rules | 2023-05-12 to 2026-12-03 | 11.2% | 1.5% | 85.1% | 2025-10 (-0.9%) | 8/44 | 2023: 11.6%, 2024: 21.0%, 2025: 5.3%, 2026: 2.9% |
| ETH | phoenix | always | 2025-11-18 to 2026-11-21 | -2.6% | 3.2% | 100.0% | 2026-02 (-0.8%) | 8/13 | 2025: -0.1%, 2026: -2.5% |
| ETH | phoenix | rules | 2025-11-18 to 2026-11-21 | 0.2% | 0.4% | 17.1% | 2025-12 (-0.1%) | 3/13 | 2025: -0.3%, 2026: 0.5% |
| HYPE | hyperliquid | always | 2024-12-05 to 2026-12-03 | 15.8% | 0.3% | 100.0% | 2026-12 (0.1%) | 0/25 | 2024: 6.7%, 2025: 18.7%, 2026: 5.9% |
| HYPE | hyperliquid | rules | 2024-12-05 to 2026-12-03 | 8.4% | 9.2% | 97.5% | 2025-10 (-8.5%) | 2/25 | 2024: 4.4%, 2025: 8.2%, 2026: 4.0% |
| HYPE | phoenix | always | 2026-02-18 to 2026-12-03 | -1.0% | 2.3% | 100.0% | 2026-03 (-1.0%) | 4/11 | 2026: -0.8% |
| HYPE | phoenix | rules | 2026-02-18 to 2026-12-03 | 1.7% | 0.5% | 40.3% | 2026-05 (-0.4%) | 1/11 | 2026: 1.4% |
