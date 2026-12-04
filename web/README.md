# 4lpha SOL web

A local preview of the 2026-12-03 Claude Design export. The 20 screens and states use the export's example numbers, charts, balances and addresses. Wallet approval, hiring, trading, pausing and withdrawal are prototype transitions. They do not call a wallet or the plane.

## Run

For a double-click launch, install Node.js 22.12 or later with npm, then open the launcher in the repository root:

- Windows: double-click `Start 4lpha.cmd`.
- macOS: double-click `Start 4lpha.command` in Finder. If a copy has lost its executable permission, run `chmod +x "Start 4lpha.command"` once from the repository root.

The first launch installs the dependencies and needs internet access. The launcher opens Marketplace in your default browser. Keep the terminal open while using the app and press Ctrl+C there to stop the server. Opening the launcher again reuses the running preview.

Use Node 22.12 or later. From this directory:

```sh
npm ci --ignore-scripts
npm run dev -- --hostname 127.0.0.1 --port 3017
```

Open [Marketplace](http://127.0.0.1:3017/) or the [screen directory](http://127.0.0.1:3017/screens). The original HTML filenames also resolve to their screens. To run the production preview, use `npm run build` followed by `npm start -- --hostname 127.0.0.1 --port 3017`.

## Assets

The stylesheet, 4lpha wordmark and chart fixtures come from the supplied export. Fonts are served locally with their licenses in `public/assets/fonts`.

| Asset | Source |
| --- | --- |
| Solana | [Solana token list](https://github.com/solana-labs/token-list/blob/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png) |
| Bitcoin | [Bitcoin Core](https://github.com/bitcoin/bitcoin/blob/master/share/pixmaps/bitcoin128.png) |
| Ethereum | [Ethereum.org site icon](https://ethereum.org/favicon.ico) |
| HYPE | [Hyperliquid token icon](https://app.hyperliquid.xyz/coins/HYPE.svg) |
| Solflare | Icon embedded in `@solana/wallet-adapter-solflare@0.6.34` |
| Inter Tight and IBM Plex Mono | [Google Fonts](https://fonts.google.com/) |
