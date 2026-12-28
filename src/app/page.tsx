import Dashboard from "@/components/Dashboard";
import FestivalCountdownCard from "@/components/FestivalCountdownCard";
import { buildDashboard, type DashboardData } from "@/lib/dashboard";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Page() {
  let initial: DashboardData | null = null;
  let initialError: string | null = null;

  try {
    initial = await buildDashboard();
  } catch (error) {
    initialError = error instanceof Error ? error.message : "未能連接香港天文台開放數據。";
  }

  return (
    <Dashboard
      initial={initial}
      initialError={initialError}
      festivalCard={<FestivalCountdownCard />}
    />
  );
}
