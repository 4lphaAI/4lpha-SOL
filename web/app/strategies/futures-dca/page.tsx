import { redirect } from "next/navigation";

// Futures DCA is not a v1 strategy (CLAUDE.md ruling 4). next.config.mjs redirects this route to the
// marketplace; this page does the same if the redirect is ever bypassed.
export default function Page() {
  redirect("/");
}
