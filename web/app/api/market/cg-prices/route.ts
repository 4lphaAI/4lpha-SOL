// The web reads no spot prices any more. Kept, empty, for released Android builds that still poll it (see ../spot).
import { ok } from "../../../../lib/market/respond";

export function GET() {
  return ok({ prices: {}, missing: [] }, 300);
}
