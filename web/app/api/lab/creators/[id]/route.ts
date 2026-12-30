// A public profile: a nickname, what is in the list, and one line for what was.
import { readCreator } from "@/lib/lab/client";
import { failure, openRead, PERSON_ID } from "@/lib/lab/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return PERSON_ID.test(id) ? openRead(req, () => readCreator(id)) : failure(404, "not_found", "There is no such profile.");
}
