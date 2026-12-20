export const CHECKLIST_BODY_PREFIX = "AK_CHECKLIST:";

export type ChecklistShare = {
  bookingId: string;
  office: string;
  branch: string;
  serviceName: string;
  guideName: string;
  items: string[];
};

export function checklistAdTitle(share: Pick<ChecklistShare, "office" | "branch" | "serviceName">) {
  const place = [share.office, share.branch].filter(Boolean).join(" · ");
  return [place, share.serviceName].filter(Boolean).join(" — ") || "Checklist";
}

export function encodeChecklistBody(share: ChecklistShare) {
  return `${CHECKLIST_BODY_PREFIX}${JSON.stringify(share)}`;
}

export function parseChecklistShare(body: string, payload: unknown): ChecklistShare | null {
  const fromPayload = asShare(payload);
  if (fromPayload) return fromPayload;
  if (!body.startsWith(CHECKLIST_BODY_PREFIX)) return null;
  try {
    return asShare(JSON.parse(body.slice(CHECKLIST_BODY_PREFIX.length)));
  } catch {
    return null;
  }
}

function asShare(value: unknown): ChecklistShare | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const items = Array.isArray(row.items) ? row.items.filter((item): item is string => typeof item === "string" && item.trim().length > 0) : [];
  if (typeof row.bookingId !== "string" || items.length === 0) return null;
  return {
    bookingId: row.bookingId,
    office: typeof row.office === "string" ? row.office : "",
    branch: typeof row.branch === "string" ? row.branch : "",
    serviceName: typeof row.serviceName === "string" ? row.serviceName : "",
    guideName: typeof row.guideName === "string" ? row.guideName : "",
    items,
  };
}
