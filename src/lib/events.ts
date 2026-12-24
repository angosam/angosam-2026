/**
 * Every fact printed on the pages and flyers lives here. Edit this file to
 * change a time, venue or title; the pages and all four flyers follow.
 */

export type EventDay = {
  /** e.g. "Day One" */
  label: string;
  weekday: string;
  weekdayShort: string;
  day: string;
  month: string;
  monthShort: string;
  year: string;
  title: string;
  venue: string;
  area: string;
  time: string;
};

export type ReunionEvent = {
  id: "national" | "sixteens";
  path: string;
  kicker: string;
  title: string;
  shortTitle: string;
  description: string;
  hashtag: string;
  days: EventDay[];
  /** Fixed set year (the anniversary is for one set only). */
  fixedSetYear?: string;
  invitation?: string;
};

export const NATIONAL: ReunionEvent = {
  id: "national",
  path: "/national-reunion",
  kicker: "You are cordially invited to the",
  title: "2026 ANGOSAM National Convention",
  shortTitle: "National Convention 2026",
  description:
    "Two days of fellowship for every set of Anglican Secondary School, Makurdi: the Annual General Meeting, then the Grand Reunion Night.",
  hashtag: "#ANGOSAM2026",
  invitation:
    "Governors and members, please extend this invitation to all your members.",
  days: [
    {
      label: "Day One",
      weekday: "Monday",
      weekdayShort: "Mon",
      day: "28",
      month: "December",
      monthShort: "Dec",
      year: "2026",
      title: "Annual General Meeting",
      venue: "Anglican Secondary School",
      area: "Makurdi",
      time: "8:00 AM – 4:00 PM",
    },
    {
      label: "Day Two",
      weekday: "Tuesday",
      weekdayShort: "Tue",
      day: "29",
      month: "December",
      monthShort: "Dec",
      year: "2026",
      title: "Grand Reunion Night",
      venue: "Sychar Bar",
      area: "Old GRA, Makurdi",
      time: "6:00 PM",
    },
  ],
};

export const SIXTEENS: ReunionEvent = {
  id: "sixteens",
  path: "/sixteens-aniversary",
  kicker: "Celebrating",
  title: "Set 2016 · 10th Anniversary Reunion",
  shortTitle: "Set 2016 Reunion",
  description:
    "Ten years since we left Anglican Secondary School, Makurdi. Bring the stories and the laughter: Set 2016 is coming together again.",
  hashtag: "#Set2016at10",
  fixedSetYear: "2016",
  days: [
    {
      label: "The Reunion",
      weekday: "Sunday",
      weekdayShort: "Sun",
      day: "27",
      month: "December",
      monthShort: "Dec",
      year: "2026",
      title: "10th Anniversary Reunion",
      venue: "JS Tarka Foundation",
      area: "Makurdi",
      time: "From 3:00 PM",
    },
  ],
};
