import type { Metadata } from "next";
import { EventPage } from "@/components/EventPage";
import { NATIONAL } from "@/lib/events";

export const metadata: Metadata = {
  title: NATIONAL.title,
  description: `Mon 28 – Tue 29 December 2026, Makurdi. ${NATIONAL.description}`,
  openGraph: { title: NATIONAL.title, description: "28th – 29th December 2026 · Makurdi" },
};

export default function Page() {
  return <EventPage event={NATIONAL} />;
}
