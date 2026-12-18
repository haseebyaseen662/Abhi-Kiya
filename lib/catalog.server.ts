import "server-only";

import { fallbackCenters, sortCenters, type CatalogCenter, type ServiceCatalog } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";

export async function fetchCatalog(): Promise<ServiceCatalog> {
  const supabase = await createClient();
  if (!supabase) return { centers: fallbackCenters, source: "local" };

  const [centersResult, servicesResult] = await Promise.all([
    supabase.from("service_centers").select("id, office, branch, city"),
    supabase.from("services").select("id, name, center_id"),
  ]);

  if (centersResult.error || servicesResult.error || !centersResult.data || !servicesResult.data) {
    return { centers: fallbackCenters, source: "local" };
  }

  const servicesByCenter = new Map<string, CatalogCenter["services"]>();
  for (const service of servicesResult.data) {
    const list = servicesByCenter.get(service.center_id) ?? [];
    list.push({ id: service.id, name: service.name });
    servicesByCenter.set(service.center_id, list);
  }

  const centers = sortCenters(
    centersResult.data.map((center) => ({
      id: center.id,
      office: center.office,
      branch: center.branch,
      city: center.city,
      services: (servicesByCenter.get(center.id) ?? []).sort((a, b) => a.name.localeCompare(b.name)),
    })),
  );

  return { centers, source: "database" };
}
