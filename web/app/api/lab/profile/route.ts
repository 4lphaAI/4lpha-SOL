// The name of a wallet in public, a random one until its owner changes it, and the end of everything public about it.
import { NAME_PROBLEMS, publicName } from "@4lpha/strategy-engine";
import { eraseProfile, nameProfile, readProfile } from "@/lib/lab/client";
import { hourly } from "@/lib/lab/keep";
import { answered, failure, gate } from "@/lib/lab/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** Proposed (section 14.5). */
const HOURLY = { wallet: 5, ip: 20 };

export async function GET(req: Request) {
  const who = await gate(req, false);
  return who instanceof Response ? who : answered(() => readProfile(who.owner));
}
export async function POST(req: Request) {
  const who = await gate(req, true);
  if (who instanceof Response) return who;
  const nickname = publicName(who.body.nickname);
  if (!nickname.ok) return failure(400, "nickname", NAME_PROBLEMS[nickname.why]);
  return answered(() => hourly("nickname", who.owner, who.ip, HOURLY, (n) => `That is ${n} changes in an hour. Try again a little later.`, () => nameProfile(who.owner, nickname.name)));
}
export async function DELETE(req: Request) {
  const who = await gate(req, true);
  return who instanceof Response ? who : answered(() => eraseProfile(who.owner));
}
