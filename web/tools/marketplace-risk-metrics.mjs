const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const round = n => Number(n.toFixed(8));

export const riskMethod = "Max drawdown uses consecutive hourly closing equity including the initial capital and exit costs. Sharpe uses UTC daily simple net returns, a 0% risk-free rate, sample standard deviation and sqrt(365).";

// equity[0] is starting capital. The last close of each UTC day is at index 24, 48, ...
export function hourlyRisk(from, until, equity) {
  const hours = (until-from)/HOUR;
  if (from % DAY !== 0 || until % DAY !== 0 || hours <= 0 || equity.length !== hours+1 || !(equity[0] > 0))
    throw new RangeError("Expected initial capital and every hourly close of complete UTC days");
  let peak = equity[0], drawdown = 0, previousDay = equity[0], mean = 0, sumSquares = 0, count = 0;
  for (let i=0; i<equity.length; i++) {
    const value = equity[i];
    if (!Number.isFinite(value) || value < 0) throw new RangeError("Invalid hourly equity");
    peak = Math.max(peak,value);
    drawdown = Math.max(drawdown,1-value/peak);
    if (i && i % 24 === 0) {
      if (previousDay > 0) {
        const daily = value/previousDay-1;
        count++;
        const delta = daily-mean;
        mean += delta/count;
        sumSquares += delta*(daily-mean);
      }
      previousDay = value;
    }
  }
  const sd = count > 1 ? Math.sqrt(sumSquares/(count-1)) : 0;
  const sharpe = count === hours/24 && sd > 1e-14 ? mean*Math.sqrt(365)/sd : null;
  return { hourlyCloses:hours, dailyReturnCount:count, maxDrawdown:round(drawdown),
    sharpeRatio:sharpe === null ? null : round(sharpe), netReturn:round(equity.at(-1)/equity[0]-1) };
}
