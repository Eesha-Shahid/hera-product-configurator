import { IContact, LeadStage } from "./types";
import { LeadUpdate } from "../../lib/services/contact/types";

const DAY = 24 * 60 * 60;
export const FIRST_FOLLOW_UP_DAYS = 2;
export const NEXT_FOLLOW_UP_DAYS = 7;

export interface StageMeta {
  key: LeadStage;
  label: string;
  hint: string;
  color: string; // Mantine colour name
}

/** Pipeline stages in order. Mirrors internal/pkg/contact/pipeline.go on the server. */
export const STAGES: StageMeta[] = [
  { key: "new", label: "New", hint: "Saved a design, not contacted yet", color: "blue" },
  { key: "contacted", label: "Contacted", hint: "At least one follow-up logged", color: "violet" },
  { key: "appointment", label: "Appointment", hint: "Showroom visit booked", color: "orange" },
  { key: "visited", label: "Visited", hint: "Came to the showroom", color: "teal" },
  { key: "won", label: "Won", hint: "Purchased", color: "green" },
];

export const STAGE_BY_KEY = Object.fromEntries(STAGES.map((s) => [s.key, s])) as Record<LeadStage, StageMeta>;

export const toNumber = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export const isSet = (v: unknown) => toNumber(v) > 0;
export const isTrue = (v: unknown) => v === true || v === "true";

/** Uses the server's stage when present, otherwise derives it the same way. */
export const stageOf = (c: IContact): LeadStage => {
  if (c.stage) return c.stage;
  if (isTrue(c.purchased)) return "won";
  if (isTrue(c.visited_showroom)) return "visited";
  if (isSet(c.next_showroom_appointment_date)) return "appointment";
  if (isSet(c.followed_up_date_1)) return "contacted";
  return "new";
};

export const followUpCount = (c: IContact) =>
  [c.followed_up_date_1, c.followed_up_date_2, c.followed_up_date_3].filter(isSet).length;

export const lastFollowUp = (c: IContact) =>
  Math.max(toNumber(c.followed_up_date_1), toNumber(c.followed_up_date_2), toNumber(c.followed_up_date_3));

export type Tone = "red" | "orange" | "blue" | "gray" | "green" | "teal";

export interface NextStep {
  label: string;
  tone: Tone;
}

const nowSeconds = () => Math.floor(Date.now() / 1000);

export const formatShortDate = (seconds: number) =>
  new Date(seconds * 1000).toLocaleDateString("en-SG", { day: "numeric", month: "short" });

export const relativeDays = (seconds: number, now = nowSeconds()) => {
  const days = Math.round((seconds - now) / DAY);
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
};

/** The single most useful thing to do next with a lead. */
export const nextStep = (c: IContact, now = nowSeconds()): NextStep => {
  const stage = stageOf(c);
  if (stage === "won") return { label: "Purchased", tone: "green" };

  const appointment = toNumber(c.next_showroom_appointment_date);
  if (stage === "appointment") {
    if (appointment < now - DAY) return { label: "Confirm showroom visit", tone: "orange" };
    return { label: `Showroom ${relativeDays(appointment, now)}`, tone: "teal" };
  }

  if (stage === "visited") return { label: "Send quotation", tone: "blue" };

  const count = followUpCount(c);
  if (count >= 3) return { label: "Book showroom visit", tone: "blue" };

  const due = c.follow_up_due ?? (
    count === 0
      ? toNumber(c.created_at) <= now - FIRST_FOLLOW_UP_DAYS * DAY
      : lastFollowUp(c) <= now - NEXT_FOLLOW_UP_DAYS * DAY
  );

  if (count === 0) return { label: due ? "First call overdue" : "Make first call", tone: due ? "red" : "blue" };

  const dueAt = lastFollowUp(c) + NEXT_FOLLOW_UP_DAYS * DAY;
  return due
    ? { label: `Follow-up ${count + 1} overdue`, tone: "red" }
    : { label: `Follow-up ${count + 1} ${relativeDays(dueAt, now)}`, tone: "gray" };
};

/** The fields to change when a lead is dragged forward to a new stage on the board. */
export const fieldsForStage = (c: IContact, target: LeadStage): Omit<LeadUpdate, "id"> | "needs-date" | null => {
  const now = nowSeconds();
  switch (target) {
    case "contacted":
      return isSet(c.followed_up_date_1) ? {} : { followed_up_date_1: now };
    case "appointment":
      return isSet(c.next_showroom_appointment_date) ? {} : "needs-date";
    case "visited":
      return { visited_showroom: true };
    case "won":
      return { visited_showroom: true, purchased: true };
    default:
      return null;
  }
};

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";

const AVATAR_COLORS = ["teal", "cyan", "indigo", "grape", "orange", "pink", "lime", "blue"];
export const avatarColor = (seed: string) => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
};

export const whatsappLink = (phone: string) => `https://wa.me/${phone.replace(/[^\d]/g, "")}`;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "updated", label: "Recently updated" },
  { value: "appointment", label: "Next appointment" },
  { value: "name", label: "Name A–Z" },
];

