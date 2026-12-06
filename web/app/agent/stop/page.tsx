import { OverlayScreen } from "../../../components/design/DesignScreen";

export const metadata = { title: "4lpha SOL: Stop and withdraw" };

export default function Page() {
  return <OverlayScreen base="Dashboard" modal="StopWithdraw" closeHref="/agent" />;
}
