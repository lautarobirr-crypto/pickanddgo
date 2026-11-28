import PickandGoApp from "@/components/PickandGoApp";
import SetupGuard from "@/components/SetupGuard";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <SetupGuard>
      <PickandGoApp />
    </SetupGuard>
  );
}
