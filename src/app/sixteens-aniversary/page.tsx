import type { Metadata } from "next";
import { EventPage } from "@/components/EventPage";
import { SIXTEENS } from "@/lib/events";

export const metadata: Metadata = {
  title: SIXTEENS.title,
  description: `Sunday 27 December 2026, from 3:00 PM at JS Tarka Foundation, Makurdi. ${SIXTEENS.description}`,
  openGraph: { title: SIXTEENS.title, description: "Sunday 27th December 2026 · From 3PM · JS Tarka Foundation" },
};

export default function Page() {
  return <EventPage event={SIXTEENS} />;
}
