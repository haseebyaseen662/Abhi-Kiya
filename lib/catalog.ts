import { services as staticOffices } from "@/lib/content";

export type CatalogService = {
  id: string;
  name: string;
};

export type CatalogCenter = {
  id: string;
  office: string;
  branch: string;
  city: string;
  services: CatalogService[];
};

export type OfficeChip = {
  id: string;
  office: string;
  label: string;
  branch: string;
  city: string;
  serviceNames: string[];
  keywords: string[];
};

export type ServiceCatalog = {
  centers: CatalogCenter[];
  source: "database" | "local";
};

const officeOrder = ["NADRA", "LESCO", "SNGPL", "Passport", "Excise"];

const extraKeywords: Record<string, string[]> = {
  Excise: ["vehicle", "registration", "transfer"],
};

export const fallbackCenters: CatalogCenter[] = [
  {
    id: "local-nadra",
    office: "NADRA",
    branch: "Shimla Pahari",
    city: "Lahore",
    services: [
      { id: "local-smart-cnic", name: "Smart CNIC" },
      { id: "local-cnic-renewal", name: "CNIC renewal" },
    ],
  },
  {
    id: "local-lesco",
    office: "LESCO",
    branch: "Gulberg",
    city: "Lahore",
    services: [
      { id: "local-new-meter", name: "New meter" },
      { id: "local-lesco-transfer", name: "Name transfer" },
    ],
  },
  {
    id: "local-sngpl",
    office: "SNGPL",
    branch: "Egerton Road",
    city: "Lahore",
    services: [
      { id: "local-new-connection", name: "New connection" },
      { id: "local-sngpl-transfer", name: "Name transfer" },
    ],
  },
  {
    id: "local-passport",
    office: "Passport",
    branch: "Garden Town",
    city: "Lahore",
    services: [
      { id: "local-new-passport", name: "New passport" },
      { id: "local-passport-renewal", name: "Renewal" },
    ],
  },
  {
    id: "local-excise",
    office: "Excise",
    branch: "Lahore",
    city: "Lahore",
    services: [
      { id: "local-vehicle-registration", name: "Vehicle registration" },
      { id: "local-vehicle-transfer", name: "Vehicle transfer" },
    ],
  },
];

function officeRank(office: string) {
  const index = officeOrder.indexOf(office);
  return index === -1 ? officeOrder.length : index;
}

export function sortCenters(centers: CatalogCenter[]) {
  return [...centers].sort(
    (a, b) => officeRank(a.office) - officeRank(b.office) || a.branch.localeCompare(b.branch) || a.id.localeCompare(b.id),
  );
}

export function officeChoices(centers: CatalogCenter[]) {
  const seen = new Set<string>();
  const choices: string[] = [];
  for (const center of sortCenters(centers)) {
    if (seen.has(center.office)) continue;
    seen.add(center.office);
    choices.push(center.office);
  }
  return choices;
}

export function centerChoices(centers: CatalogCenter[]) {
  return sortCenters(centers).map((center) => ({
    id: center.id,
    label: `${center.office} · ${center.branch}`,
  }));
}

export function toOfficeChips(centers: CatalogCenter[]): OfficeChip[] {
  const keywordByOffice = new Map<string, readonly string[]>(staticOffices.map((office) => [office.id, office.keywords]));
  const counts = new Map<string, number>();
  for (const center of centers) counts.set(center.office, (counts.get(center.office) ?? 0) + 1);

  return sortCenters(centers).map((center) => {
    const shared = (counts.get(center.office) ?? 0) > 1;
    const serviceNames = [...center.services].map((service) => service.name).sort((a, b) => a.localeCompare(b));
    const keywords = [
      center.office,
      center.branch,
      center.city,
      ...serviceNames,
      ...(keywordByOffice.get(center.office) ?? []),
      ...(extraKeywords[center.office] ?? []),
    ];
    return {
      id: center.id,
      office: center.office,
      label: shared ? `${center.office} ${center.branch}` : center.office,
      branch: center.branch,
      city: center.city,
      serviceNames,
      keywords: [...new Set(keywords.map((keyword) => keyword.toLowerCase()))],
    };
  });
}
