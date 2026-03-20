import { fetchApiHealth } from "@/src/infrastructure/http/api-client";

export async function getDashboardData() {
  const apiHealth = await fetchApiHealth().catch(() => ({
    service: "api",
    status: "unreachable",
  }));

  return {
    apiHealth,
    appBaseUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3500",
    apiBaseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8500",
    umamiUrl: process.env.NEXT_PUBLIC_UMAMI_URL || "http://localhost:3001",
  };
}
