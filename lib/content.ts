export type Office = "NADRA" | "LESCO" | "SNGPL" | "Passport";

export type ServiceCenter = {
  id: Office;
  label: string;
  keywords: string[];
};

export type Visit = {
  id: string;
  initials: string;
  name: string;
  office: Office;
  branch: string;
  service: string;
  visited: string;
  rating: number;
  tip: string;
  checklist: string[];
};

export const services: ServiceCenter[] = [
  { id: "NADRA", label: "NADRA", keywords: ["nadra", "cnic", "smart", "identity", "shimla"] },
  { id: "LESCO", label: "LESCO", keywords: ["lesco", "meter", "electric", "gulberg", "wapda"] },
  { id: "SNGPL", label: "SNGPL", keywords: ["sngpl", "gas", "sui", "egerton"] },
  { id: "Passport", label: "Passport", keywords: ["passport", "dgip", "immigration", "garden"] },
];

export const featuredVisit: Visit = {
  id: "sana-nadra",
  initials: "SQ",
  name: "Sana Q.",
  office: "NADRA",
  branch: "NADRA Shimla Pahari",
  service: "Smart CNIC",
  visited: "2h ago",
  rating: 4.9,
  tip: "The photo desk is on the left, before tokens. White background only. Blue ink on the form.",
  checklist: [
    "Original previous CNIC",
    "Two white-background photographs",
    "Family Registration Certificate copy",
    "Utility bill from the last 90 days, same address",
    "Attested photocopies of each original",
    "Token slip from the Shimla Pahari hall",
    "Printed NADRA form, signed in blue ink",
    "B-form if a child’s record is being updated",
  ],
};

export const guides: Visit[] = [
  {
    id: "ayesha-lesco",
    initials: "AK",
    name: "Ayesha K.",
    office: "LESCO",
    branch: "LESCO Gulberg",
    service: "New Meter",
    visited: "45m ago",
    rating: 4.9,
    tip: "Ask for the subdivision window, not the general queue. They wanted the neighbour’s meter number written on the sketch.",
    checklist: [
      "Applicant’s original CNIC",
      "Proof of ownership or a rent agreement",
      "Landlord’s CNIC copy, if the property is rented",
      "Neighbour’s meter number",
      "Site sketch showing where the meter will sit",
      "Attested photocopies",
      "One passport-size photograph",
      "Application from the Gulberg subdivision desk",
    ],
  },
  {
    id: "usman-sngpl",
    initials: "UR",
    name: "Usman R.",
    office: "SNGPL",
    branch: "SNGPL Egerton Rd",
    service: "Name Transfer",
    visited: "2h ago",
    rating: 4.8,
    tip: "The website still shows the old form. Egerton Road gave me the current one at the window.",
    checklist: [
      "Original CNIC of the new name",
      "Previous gas bill in the old name",
      "Sale deed or authority letter",
      "Name-transfer form from the Egerton Road office",
      "Two photographs",
      "Attested copies of the deed and CNIC",
      "Paid bill receipt, not only the unpaid notice",
    ],
  },
];

export const notifications = [
  {
    id: "n1",
    title: "Visit verified",
    body: "Ayesha K. logged LESCO Gulberg · New Meter, 45m ago.",
  },
  {
    id: "n2",
    title: "Visit verified",
    body: "Usman R. logged SNGPL Egerton Rd · Name Transfer, 2h ago.",
  },
  {
    id: "n3",
    title: "Refund protection",
    body: "Rs 25 comes back automatically if a checklist issue is reported.",
  },
] as const;

export const problems = [
  {
    id: "nadra",
    office: "NADRA",
    place: "Shimla Pahari",
    service: "Smart CNIC",
    time: "9:40",
    lost: "The morning is gone",
    story:
      "You took the morning off with last year’s list. This window wants a utility bill from the last 90 days. The website still does not say so.",
    brought: ["Old CNIC", "Yesterday’s photo", "Cousin’s list"],
    rejected: "Fresh utility bill",
  },
  {
    id: "lesco",
    office: "LESCO",
    place: "Gulberg",
    service: "New meter",
    time: "11:15",
    lost: "Another queue",
    story:
      "Gulberg subdivision asks for the neighbour’s meter number. The township desk never does. The papers in your folder are not the papers at this counter.",
    brought: ["CNIC", "Ownership papers"],
    rejected: "Neighbour meter number",
  },
  {
    id: "sngpl",
    office: "SNGPL",
    place: "Egerton Road",
    service: "Name transfer",
    time: "1:05",
    lost: "Sent home",
    story:
      "This office wants the sale deed stamped. Another Lahore counter still takes a plain copy. The form on the site is the old one.",
    brought: ["Old bill", "CNIC copy"],
    rejected: "Stamped sale deed",
  },
  {
    id: "passport",
    office: "Passport",
    place: "Garden Town",
    service: "Renewal",
    time: "2:30",
    lost: "Half a day",
    story:
      "The photograph and the affidavit changed this month. The token in your hand is for tomorrow.",
    brought: ["Last year’s photo", "Printed form"],
    rejected: "New affidavit",
  },
] as const;

export const steps = [
  {
    id: "pick",
    step: "01",
    title: "Pick Exact Branch & Service",
    body: "Choose NADRA, LESCO, SNGPL, or Passport, then the Lahore branch and the service. Not a city-wide guess.",
  },
  {
    id: "unlock",
    step: "02",
    title: "Unlock Rs 50 Verified Checklist from Today’s Visitor",
    body: "Someone who walked out of that branch today lists the documents the counter actually took. Rs 40 goes to them. Rs 10 is the platform.",
  },
  {
    id: "chat",
    step: "03",
    title: "Live In-App Chat",
    body: "Ask one precise question before you leave home. If the checklist is wrong and you report it, Rs 25 comes back.",
  },
] as const;

export const testimonials = [
  {
    id: "hira",
    name: "Hira Malik",
    role: "Seeker",
    area: "DHA Phase 5, Lahore",
    badge: "NADRA Shimla Pahari · Smart CNIC",
    quote:
      "I had already lost one morning to a missing attested copy. The checklist from a visitor two hours ahead of me matched the counter, line by line.",
  },
  {
    id: "ayesha",
    name: "Ayesha Khan",
    role: "Guide",
    area: "Gulberg, Lahore",
    badge: "LESCO Gulberg · New Meter",
    quote:
      "I posted what the subdivision desk actually took, forty-five minutes after I walked out. The Rs 40 was for a question I could answer in chat.",
  },
  {
    id: "bilal",
    name: "Bilal Ahmed",
    role: "Seeker",
    area: "Mozang, Lahore",
    badge: "SNGPL Egerton Road · Name Transfer",
    quote:
      "The website still listed a form they had stopped using. Usman had been at that window the same afternoon.",
  },
  {
    id: "usman",
    name: "Usman Raza",
    role: "Guide",
    area: "Egerton Road, Lahore",
    badge: "SNGPL Egerton Road · Name Transfer",
    quote:
      "Eight minutes to write the list after a verified visit. A seeker did not have to come back the next day.",
  },
] as const;

export function findVisit(id: string) {
  if (featuredVisit.id === id) return featuredVisit;
  return guides.find((guide) => guide.id === id);
}

export function matchesQuery(query: string, parts: string[]) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return parts.join(" ").toLowerCase().includes(needle);
}
