import { OverlayScreen } from "../../components/design/DesignScreen";

export const metadata = { title: "4lpha SOL: Copilot" };

export default function Page() {
  return <OverlayScreen base="Dashboard" modal="Copilot" closeHref="/agent" />;
}
