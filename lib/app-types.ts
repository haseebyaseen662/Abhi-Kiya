import type { AccountProfile } from "@/lib/account";
import type { CatalogCenter } from "@/lib/catalog";

export type PublicVisit = {
  id: string;
  guideId: string;
  guideName: string;
  office: string;
  branch: string;
  city: string;
  serviceName: string;
  visitedAt: string;
  rating: number;
  ratingCount: number;
  checklistCount: number;
};

export type ChecklistItem = {
  id: string;
  label: string;
  position: number;
};

export type BookingRecord = {
  id: string;
  visitId: string;
  seekerId: string;
  paymentState: string;
  paidAt: string | null;
  amountPkr: number;
  guideSharePkr: number;
  createdAt: string;
  tracker: string | null;
  office: string;
  branch: string;
  serviceName: string;
  guideName: string;
  guideId: string;
  visitedAt: string;
  tip: string;
  checklist: ChecklistItem[];
  rating: { score: number; review: string } | null;
  claim: { status: string; details: string; refundPkr: number } | null;
};

export type OwnVisit = {
  id: string;
  serviceId: string;
  serviceName: string;
  office: string;
  branch: string;
  visitedAt: string;
  tip: string;
  status: string;
  evidenceNote: string;
  evidencePath: string | null;
  checklist: ChecklistItem[];
};

export type AppNotification = {
  id: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
};

export type ChatMessage = {
  id: string;
  bookingId: string;
  senderId: string;
  body: string;
  createdAt: string;
  kind: "text" | "checklist";
  checklist: import("@/lib/checklist-message").ChecklistShare | null;
};

export type EarningLine = {
  id: string;
  kind: "booking" | "withdrawal" | "claim";
  title: string;
  amountPkr: number;
  status: string;
  createdAt: string;
};

export type Earnings = {
  earnedPkr: number;
  reservedPkr: number;
  availablePkr: number;
  lines: EarningLine[];
};

export type AppSnapshot = {
  account: AccountProfile | null;
  centers: CatalogCenter[];
  visits: PublicVisit[];
  bookings: BookingRecord[];
  ownVisits: OwnVisit[];
  notifications: AppNotification[];
  earnings: Earnings;
};
