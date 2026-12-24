import Image from "next/image";
import type { ReunionEvent } from "@/lib/events";
import { AttendingGenerator } from "./AttendingGenerator";
import { InfoFlyer } from "./InfoFlyer";

function mapsUrl(q: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function EventPage({ event }: { event: ReunionEvent }) {
  const national = event.id === "national";
  const theme = national ? "theme-national" : "theme-sixteens";

  return (
    <main className={`${theme} min-h-dvh overflow-x-hidden text-fg`}>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <div className="flex items-center gap-4">
          <Image src="/brand/crest.svg" alt="ANGOSAM crest" width={76} height={79} priority />
          <div className="leading-tight">
            <p className="font-caps text-3xl tracking-[0.25em] text-fg sm:text-4xl">ANGOSAM</p>
            <p className="mt-1 text-base font-extrabold tracking-[0.06em] text-fg uppercase sm:text-lg">
              Anglican Old Students Association, Makurdi
            </p>
          </div>
        </div>
        <a
          href="#flyer"
          className="hidden rounded-full bg-accent px-5 py-2.5 text-base font-bold text-accent-fg transition hover:brightness-110 sm:inline-block"
        >
          I&rsquo;m attending
        </a>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-6 pb-20 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-12">
        <div>
          {national ? (
            <>
              <p className="text-sm font-bold tracking-[0.35em] text-label uppercase">{event.kicker}</p>
              <h1 className="mt-5">
                <span className="block font-display text-[clamp(5rem,14vw,9.5rem)] leading-[0.9] font-black text-fg">
                  2026
                </span>
                <span className="block font-script text-[clamp(3.5rem,9vw,6rem)] leading-[1.05]">National</span>
                <span className="gold-text block font-caps text-[clamp(2rem,5.5vw,3.6rem)] font-bold tracking-[0.18em]">
                  CONVENTION
                </span>
              </h1>
            </>
          ) : (
            <>
              <p className="text-sm font-bold tracking-[0.35em] text-label uppercase">Set of 2016 · A decade on</p>
              <h1 className="mt-4 flex items-end gap-5">
                <span className="gold-text inline-block px-1 pt-2 font-display text-[clamp(8rem,20vw,13rem)] leading-none font-bold">10</span>
                <span className="pb-3">
                  <span className="block font-script text-6xl">Years</span>
                  <span className="mt-1 block text-lg font-extrabold tracking-[0.3em] text-label uppercase">
                    Anniversary
                  </span>
                </span>
              </h1>
              <p className="mt-6 font-script text-5xl sm:text-6xl">The Reunion</p>
            </>
          )}

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">{event.description}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#flyer"
              className="rounded-full bg-accent px-7 py-3.5 text-base font-bold text-accent-fg shadow-lg transition hover:brightness-110"
            >
              Make my &ldquo;I will be attending&rdquo; flyer
            </a>
            <a
              href="#schedule"
              className="rounded-full px-7 py-3.5 text-base font-bold ring-1 ring-line transition hover:bg-card"
            >
              See the details
            </a>
          </div>
        </div>

        <InfoFlyer event={event} />
      </section>

      {/* Schedule */}
      <section id="schedule" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <SectionTitle eyebrow="When & where" title={national ? "The programme" : "The plan"} />
          <div className={`mt-10 grid gap-6 ${event.days.length > 1 ? "md:grid-cols-2" : "max-w-2xl"}`}>
            {event.days.map((d) => (
              <article key={d.label} className="rounded-3xl bg-card p-7 ring-1 ring-line sm:p-8">
                <div className="flex items-start gap-6">
                  <div className="grid w-28 shrink-0 place-items-center rounded-2xl bg-fill py-3 text-center text-fg ring-1 ring-line">
                    <span className="text-base font-extrabold tracking-[0.2em] uppercase">{d.weekdayShort}</span>
                    <span className="text-5xl leading-none font-black">{d.day}</span>
                    <span className="text-base font-extrabold tracking-[0.08em] uppercase">
                      {d.monthShort} {d.year}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold tracking-[0.3em] text-label uppercase">{d.label}</p>
                    <h3 className="mt-1 text-2xl leading-tight font-extrabold sm:text-[1.7rem]">{d.title}</h3>
                    <dl className="mt-4 space-y-1.5 text-base font-semibold">
                      <div>
                        <dt className="sr-only">Venue</dt>
                        <dd>📍 {d.venue}, {d.area}</dd>
                      </div>
                      <div>
                        <dt className="sr-only">Time</dt>
                        <dd className="text-label">🕗 {d.time}</dd>
                      </div>
                    </dl>
                    <a
                      href={mapsUrl(`${d.venue}, ${d.area}, Benue, Nigeria`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-block text-base font-bold text-accent-link underline-offset-4 hover:underline"
                    >
                      Get directions →
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {event.invitation && <p className="mt-8 max-w-2xl text-base text-muted">{event.invitation}</p>}
        </div>
      </section>

      {/* Generator */}
      <section id="flyer" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <SectionTitle
            eyebrow="Spread the word"
            title={national ? "Tell them you’ll be there" : "Show the set you’re coming"}
          />
          <p className="mt-4 mb-10 max-w-2xl text-muted">
            Add your photo, crop it, put your name on it, and download a square flyer ready for WhatsApp, Instagram
            and Facebook.
          </p>
          <AttendingGenerator event={event} />
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-base text-muted sm:px-8">
          <p>ANGOSAM · Anglican Old Students Association, Makurdi</p>
          <p className="font-bold text-label">{event.hashtag}</p>
        </div>
      </footer>
    </main>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="text-sm font-bold tracking-[0.35em] text-label uppercase">{eyebrow}</p>
      <h2 className="mt-3 font-display text-5xl tracking-wide sm:text-6xl">{title}</h2>
    </div>
  );
}
