// One public strategy with its rules and what it did; after it ended, its one line.
import { readEntry } from "@/lib/lab/client";
import { ENTRY_ID, failure, openRead } from "@/lib/lab/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return ENTRY_ID.test(id) ? openRead(req, () => readEntry(id)) : failure(404, "not_found", "This strategy is not in 4lphaSim.");
}
