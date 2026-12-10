// While the screen moves (a page or sheet sliding, a tab opening, a scroll, a drag), new market data
// waits: a refresh re-renders the whole app on the JS thread, and in the middle of a motion that shows
// as a stutter. The data is applied once the motion is over (within about half a second).

let until = 0

/** Hold live re-renders for the next ms milliseconds. */
export function holdLive(ms: number) {
  const t = Date.now() + ms
  if (t > until) until = t
}

/** Milliseconds left in the current hold, 0 when none. */
export function liveHeldFor(): number {
  return Math.max(0, until - Date.now())
}
