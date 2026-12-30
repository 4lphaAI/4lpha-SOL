// Sentences that show how a strategy may be typed, for the chat's opening screen and for the list of ready strategies.

/** These words open the list of ready strategies; code answers them without a model. */
export const LAB_START = ["Help me build my own trading strategy", "Giúp tôi tạo chiến lược giao dịch riêng"] as const;
export const PROMPTS = {
  en: ["Buy BTC when EMA 20 crosses above EMA 50 on 4h, stop loss 3%, take profit 6%", "Long the strongest of BTC, ETH and SOL over 7 days, one position at a time, trailing stop 8%", "Trade SOL both ways when the price breaks the 20 day high or low, trailing stop 6%"],
  vi: ["Mua BTC khi EMA 20 cắt lên EMA 50 khung 4h, cắt lỗ 3%, chốt lời 6%", "Long đồng mạnh nhất trong BTC, ETH, SOL trong 7 ngày, mỗi lúc 1 vị thế, trailing stop 8%", "Đánh hai chiều SOL khi giá phá đỉnh hoặc đáy 20 ngày, trailing stop 6%"],
};
/** The address goes where the cursor stands. */
export const READ_WALLET = "Read the trading habits of this wallet: ";
