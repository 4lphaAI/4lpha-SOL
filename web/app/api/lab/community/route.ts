// The Community list: public strategies by their simulated return (docs/specs/strategy-builder.md sections 9.3 and 19.2).
import { isMarket, isSimSort } from "@4lpha/strategy-engine";
import { readCommunity } from "@/lib/lab/client";
import { failure, openRead } from "@/lib/lab/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const { searchParams: q } = new URL(req.url), page = Number(q.get("page") ?? 1), market = q.get("market") || null, by = q.get("sort") || null, dir = q.get("dir") || "down";
  if (!Number.isInteger(page) || page < 1 || page > 1_000 || (market !== null && !isMarket(market)) || (by !== null && !isSimSort(by)) || (dir !== "up" && dir !== "down")) return failure(400, "validation_failed", "Unknown page, market or order.");
  return openRead(req, () => readCommunity(page, market, by === null ? null : { by, up: dir === "up" }));
}
