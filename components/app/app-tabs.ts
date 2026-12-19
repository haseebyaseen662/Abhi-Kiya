import { CalendarDays, House, MessageCircle, User } from "lucide-react";

export const appTabs = [
  { id: "home", label: "Home", icon: House },
  { id: "bookings", label: "Bookings", icon: CalendarDays },
  { id: "messages", label: "Messages", icon: MessageCircle },
  { id: "account", label: "Account", icon: User },
] as const;

export type AppTabId = (typeof appTabs)[number]["id"];
