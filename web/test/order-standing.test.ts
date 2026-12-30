// A rule for later must never open a position now, and an order with a condition about closing is still an order.
import { describe, expect, it } from "vitest";
import { parseOrderText } from "@/lib/copilot/order/parse";
import { isStandingRule } from "@/lib/copilot/order/standing";

describe("an order to open now", () => {
  it.each([
    "long $100 BTC with 10% stop loss", "mua 100$ BTC cắt lỗ 5%", "short 2 SOL at 5x, take profit 8%", "buy 0.01 BTC at 60000", "long $100 BTC, stop loss if it drops 5%", "long $100 BTC, sell when it hits 70000",
    "long $100 BTC, close when price hits 70000", "long $100 BTC, take profit when up 10%", "mua 100$ BTC, chốt lời khi lãi 10%", "mua 100$ BTC, cắt lỗ nếu giảm 5%", "long $100 SOL now, exit if it falls 5%",
    "long $100 BTC stop loss 5% and if it pumps take profit 10%", "long $100 BTC and close it if it drops 5%", "long 100$ BTC cắt lỗ 5% khi giá giảm", "Long BTC 100 USDC đòn bẩy 5, dừng lỗ 3% chốt lời 6% khi đạt",
    "long 100 usdc sol, bán khi giá lên 10%", "long $100 BTC. If price drops 5% stop out", "long $100 BTC once", "buy $50 SOL as soon as possible", "mua ngay 100$ SOL khi còn rẻ", "long $100 BTC, RSI looks low",
    "short the breakout, short $50 SOL 3x", "long $100 BTC daily candle looks good", "short $50 ETH, cover when it drops 5%", "mua 100$ BTC ngay lúc này", "long $100 BTC at the moment", "short $100 BTC, buy back when it drops 5%", "short $100 BTC, mua lại khi giảm 5%", "long $100 BTC, chốt khi lên 70000", "long $100 BTC, out if below 60000", "long $100 BTC, cut if it drops 5%", "long $100 BTC, tăng 10% thì bán",
    "long $100 BTC always use 5x", "long $100 BTC, hold as long as possible", "long $100 BTC, stop loss 5%, take profit 10% if possible", "mua 100$ BTC, lỗ 5% thì cắt", "buy $100 BTC then sell after it gains 5%", "long $100 BTC, sell stop 60000", "ok then long $100 BTC", "vậy thì mua 100$ BTC",
    "BTC đã giảm 5%, mua 100$", "BTC dropped 5%, long $100", "long $100 BTC market, sl 2% in case it dumps", "long $100 BTC, sell half when up 10%",
    "BTC looks strongest, long $100 BTC", "buy $20 SOL after all", "BTC is down 5% in 2 hours, long $100", "long $100 BTC, I will set a stop later", "mua 100$ BTC đi, sau này tính tiếp", "long $100 BTC since it is cheap", "limit buy $100 BTC at 60000",
  ])("%s", (s) => { expect(isStandingRule(s)).toBe(false); });
  it("is read as one by the order chat", () => {
    for (const s of ["long 100$ BTC cắt lỗ 5% khi giá giảm", "long $100 BTC once", "buy $50 SOL as soon as possible", "long $100 BTC, RSI looks low"]) expect(parseOrderText(s, ["BTC", "SOL"]).isOrder).toBe(true);
  });
});

describe("a rule for later", () => {
  it.each([
    "buy $100 BTC when RSI is below 30", "Mỗi lần BTC giảm 5% thì mua 100$", "cứ giảm 5% là mua 100$ BTC", "giảm 5% là mua 100$ BTC", "long 100$ btc moi lan giam 5%", "buy $100 BTC every Tuesday", "buy $100 BTC on Mondays", "buy $100 BTC every 4h",
    "long $100 BTC after it drops 5%", "long $100 BTC while price is above 60000", "buy $100 BTC at every dip", "long $100 BTC on each red candle", "auto buy $100 BTC on dips", "long $100 SOL as long as funding is negative",
    "mua 100$ BTC lúc giá về 60000", "mua 100$ BTC bất cứ lúc nào RSI thấp", "sau khi BTC giảm 5% mua 100$", "long $100 BTC trong khi giá trên 60000", "long BTC $100 on a 4h close above 70000", "long $100 BTC the moment it crosses 70k",
    "long $100 BTC tomorrow", "long $100 BTC in 2 hours", "long $100 BTC at 9am", "mua 100$ BTC sáng mai", "mua 100$ BTC lúc 9h", "canh BTC về 60k mua 100$", "2 tiếng nữa mua 100$ BTC", "long $100 BTC should it dip to 60k", "long $100 BTC, but only if ETH is up",
    // The close of a candle is not a way out.
    "long $100 BTC, after the daily close", "long $100 BTC, wait for the candle close", "long $100 BTC. After the close", "mua 100$ BTC, đợi đóng nến", "mua 100$ BTC, khi đóng nến ngày", "buy $100 BTC at close if green", "long $100 BTC at the 4h close if above 60000",
    "buy $100 BTC and once the stop hunt is over", "long $100 BTC and when price gets close to 60000",
    // Picks a market by itself, again and again.
    "Long the strongest of BTC, ETH and SOL over 7 days, one position at a time, trailing stop 8%", "Long đồng mạnh nhất trong BTC, ETH, SOL trong 7 ngày, mỗi lúc 1 vị thế, trailing stop 8%", "long $100 of the weakest coin",
    // A leaving word inside an event.
    "long $100 BTC, if it moves out of the range", "long $100 BTC, when there is a rate cut", "mua 100$ BTC, khi nến ngày chốt xanh", "mua 100$ BTC, khi chốt nến xanh", "mua 100$ BTC, khi exit poll ra", "long $100 BTC, when the range target is clear", "long $100 BTC stop loss 5% when the dollar falls", "mua 100$ BTC cắt lỗ 5% khi dầu giảm",
    // The event first, then the opening.
    "BTC xuống 60k thì mua 100$", "BTC rớt 5% thì long 100$", "BTC lên 70k thì short 100$", "BTC sập thì mua 100$", "long 100$ btc xuong 60k thi mua", "BTC drops 5% then buy $100", "BTC breaks 70k, long $100", "BTC dips to 60k -> long $100", "RSI thấp -> mua 100$ BTC",
    // Later, or again, without a condition word.
    "mua 100$ BTC ngày mai", "mua 100$ BTC tối nay", "mua 100$ BTC sau 2 tiếng", "mua 100$ BTC hằng tuần", "mua 100$ BTC trong 1 giờ nữa", "buy $100 BTC next Monday", "long $100 BTC later", "buy $100 BTC every other day", "buy $100 BTC twice a day", "buy $100 BTC per week", "mua 100$ BTC hằng ngày", "mua 100$ BTC mỗi đầu tháng",
    "mua 100$ BTC đều đặn", "mua dần 100$ BTC", "buy $100 BTC at the next dip", "long $100 BTC next time it drops 5%", "long $100 BTC in case it drops to 60k", "long $100 BTC on a break above 70000", "long $100 BTC upon breakout", "long $100 BTC at breakout",
    "long $100 BTC provided funding stays negative", "long $100 BTC buy stop 70000", "buy $100 BTC daily close above 70000", "long $100 BTC above 70000", "short $50 ETH, cover when it drops 5% and short again",
    "keep buying $100 BTC", "always long $100 BTC after a 5% drop", "chờ BTC về 60000 rồi mua 100$", "buy $100 BTC daily", "long $100 BTC on the breakout",
  ])("%s", (s) => { expect(isStandingRule(s)).toBe(true); expect(parseOrderText(s, ["BTC", "SOL"]).isOrder).toBe(false); });
  // The stop is there too, and the condition is still about opening. Read as orders these would open at once.
  it.each([
    "long $100 BTC stop loss 5% khi RSI dưới 30", "mua 100$ BTC cắt lỗ 5% khi giá phá đỉnh", "long $100 BTC, if it breaks out stop loss 3%", "long $100 BTC, if it drops stop loss 3%", "long $100 BTC if it drops 5% stop loss 3%",
    "long $100 BTC when it pumps take profit 10%", "if BTC drops 5% long $100 with stop loss 3%", "long $100 BTC no stop loss when it dips", "mua 100$ BTC không cắt lỗ khi giá giảm", "short $100 ETH tp 5% khi giá tăng",
    "sell $100 BTC when it hits 70000", "nếu ETH giảm 5% thì long $100, cắt lỗ 3%", "long $100 BTC tp 10% sl 5% when price breaks 70000",
  ])("%s", (s) => { expect(isStandingRule(s)).toBe(true); });
});
