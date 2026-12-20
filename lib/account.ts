export type AccountRole = "seeker" | "guide";

export type AccountProfile = {
  id: string;
  displayName: string;
  role: AccountRole | null;
  signupRole: AccountRole | null;
  guideEnabled: boolean;
  seekerEnabled: boolean;
  city: string;
  phone: string | null;
  centerId: string | null;
  centerLabel: string | null;
};
