export type AccountRole = "seeker" | "guide";

export type AccountProfile = {
  id: string;
  displayName: string;
  role: AccountRole | null;
  city: string;
  phone: string | null;
  centerId: string | null;
  centerLabel: string | null;
};
