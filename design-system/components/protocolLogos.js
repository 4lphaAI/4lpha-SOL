// Maps a protocol/venue display name to its logo asset. Used wherever a
// protocol name would otherwise render as plain text in a meta row.
export const PROTOCOL_LOGOS = {
  "Uniswap": "../../assets/protocols/uniswap.png",
  "Ondo": "../../assets/protocols/ondo.png",
  "uniswap": "../../assets/protocols/uniswap.png",
  "ondo": "../../assets/protocols/ondo.png",
  "PancakeSwap v3": "../../assets/protocols/pancakeswap.png",
  "PancakeSwap": "../../assets/protocols/pancakeswap.png",
  "Venus": "../../assets/protocols/venus.png",
  "Four.meme": "../../assets/protocols/fourmeme.png",
  "Flap.sh": "../../assets/protocols/flapsh.png",
  "bStocks": "../../assets/protocols/bstocks.png",
  "fourmeme": "../../assets/protocols/fourmeme.png",
  "flapsh": "../../assets/protocols/flapsh.png",
  "bstocks": "../../assets/protocols/bstocks.png",
};
Object.assign(window, { PROTOCOL_LOGOS });
