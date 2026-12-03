import React from "react";

/** Binance Agentic Wallet logo lockup, used as supplied (assets/protocols/binance-agentic-wallet.png). */
export function AgenticWalletBadge({ size = "md", ...rest }) {
  return (
    <img src="../../assets/protocols/binance-agentic-wallet.png" alt="Agentic Wallet"
      className={`fl-walletbadge fl-walletbadge--${size}`} {...rest} />
  );
}
