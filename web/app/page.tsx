import { redirect } from "next/navigation";

// Home (marketplace) comes next; until then the copilot is the entry screen.
export default function Home() {
  redirect("/copilot");
}
