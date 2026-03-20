import type { ServiceStatus } from "@/src/domain/entities/service-status";

const API_URL =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8500";

export async function fetchApiHealth(): Promise<ServiceStatus> {
  const response = await fetch(`${API_URL}/`, {
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    throw new Error("Unable to reach API");
  }

  return response.json();
}
