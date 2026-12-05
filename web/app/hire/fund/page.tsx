import { OverlayScreen } from "../../../components/design/DesignScreen";

export const metadata = { title: "4lpha SOL: Hire, fund" };

export default function Page() {
  return <OverlayScreen base="Main" modal="HireFund" closeHref="/" />;
}
