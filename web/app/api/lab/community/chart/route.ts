// The chart on top of 4lphaSim: the returns of the leading public strategies over time (docs/specs/strategy-builder.md section 26).
import { isChartRange } from "@4lpha/strategy-engine";
import { readPerformance } from "@/lib/lab/client";
import { failure, openRead } from "@/lib/lab/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const range = new URL(req.url).searchParams.get("range") || "all";
  return isChartRange(range) ? openRead(req, () => readPerformance(range)) : failure(400, "validation_failed", "Unknown range.");
}
