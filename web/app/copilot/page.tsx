import { OverlayScreen } from "../../components/design/DesignScreen";

export const metadata = { title: "Copilot" };

export default function Page() {
  return <OverlayScreen base="Dashboard" modal="Copilot" closeHref="/agent" />;
}
