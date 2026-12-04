# Draft: request to Phoenix for a service account (the operator sends it)

Internal. Not sent. Edit freely before sending (Discord, Telegram or the builder contact Phoenix gave you).

---

Hi Phoenix team,

We are building 4lpha SOL for the Solana "Perps and Prediction Markets" hackathon: hosted agents that trade Phoenix perps for a user while the user's own wallet stays the owner of the trader account.

How it works on Phoenix:

- The user's wallet is the trader `authority`. It deposits USDC and signs `DelegateTrader` to make a per-user agent key the `position_authority`. Withdrawals and delegation stay with the owner.
- Our lead strategy is a delta-neutral carry inside one Phoenix account: swap part of the USDC into spot collateral (SOL, wETH, wHYPE, cbBTC), short the same size on the perp, collect funding.
- Orders go through our Flight builder `ESpvQ1JEN7VtgYMdsqVLkX5WSCEqcNs8iW2DNVpiNgNT`.

What we tested on mainnet at small size (Rise SDK 0.12.1): register, deposit and delegate in one owner transaction; agent-signed orders and stops; agent-signed collateral swaps both ways for SOL, wETH and wHYPE; withdraw-by-agent paths all refused; withdraw plus revoke in one owner transaction.

The one gap: `POST /v1/ix/swap` refuses a session of the position authority (`403 Not authorized to build swaps for this authority`). As documented, it builds only for the `authority`'s own session or for "service accounts with the route scope". Our agents need to swap without asking the user to sign in to Phoenix separately.

Could you issue a service account with the `/v1/ix/swap` route scope for 4lpha? We would only call it with `positionAuthority` set to the agent key delegated on that trader, `traderPdaIndex` 0 and `traderSubaccountIndex` 0. Happy to share the wallet addresses, expected volume or anything else you need, and to follow any rate limits.

Two short questions while we are here:

1. Is building the swap ourselves (SDK `buildSwapNativeIx` / `buildSwapSpotWithUsdcIx` with our own venue instructions) a supported path for an integrator, or do you prefer we use `/v1/ix/swap`?
2. Who executes triggered stops and conditionals (`ExecuteStopLoss`, `ExecuteConditionalOrders`), and is there any expected latency after the mark crosses the trigger?

Thanks,
<name> - 4lpha
