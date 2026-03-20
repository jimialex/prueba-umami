import { getDashboardData } from "@/src/application/lib/get-dashboard-data";
import { HomeShell } from "@/src/presentation/home/home-shell";

export default async function Page() {
  const data = await getDashboardData();

  return (
    <HomeShell
      apiHealth={data.apiHealth}
      appBaseUrl={data.appBaseUrl}
      apiBaseUrl={data.apiBaseUrl}
      umamiUrl={data.umamiUrl}
    />
  );
}
