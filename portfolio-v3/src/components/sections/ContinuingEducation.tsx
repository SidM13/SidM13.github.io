import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowRight, BookOpen, ChartNoAxesCombined, ClipboardList, Code, Cpu, Database, GraduationCap, Layers, Lightbulb, MapPin, Megaphone, Network, Truck, Users, type LucideIcon } from "lucide-react";
import { SectionShell } from "@/components/Container";
import { SectionHeader } from "@/components/SectionHeader";
import { Reveal } from "@/components/Reveal";
import { OrganizationLogo } from "@/components/OrganizationLogo";
import { ReviewFlag } from "@/components/ReviewFlag";
import { PhotoBackdrop } from "@/components/PhotoBackdrop";
import { CampusScene } from "@/components/CampusScene";
import { continuing } from "@/data/education";
import { assetsById } from "@/data/assetManifest";
import type { ContinuingCourse } from "@/types/content";
import { publicUrl } from "@/utils/publicUrl";
import { cn } from "@/utils/cn";

const DETAILS_HREF = publicUrl("documents/Siddharth-Manchanda-Academic-CV.pdf");

/** Decorative icon per course; anything not listed gets a book. */
const COURSE_ICONS: Record<string, LucideIcon> = {
  "Digital Media & Social Networks": Network,
  "Harnessing AI": Cpu,
  "Building Better Business Models": Layers,
  "Go-to-Market Business Strategy": ChartNoAxesCombined,
  "Leading the Future of Finance": Database,
  "Introduction to Python Programming": Code,
  "Building AI Products Through Rapid Prototyping": Lightbulb,
  Marketing: Megaphone,
  Leadership: Users,
  "Project Management": ClipboardList,
  "Operations & Supply Chain": Truck,
};

/** Red = on campus, slate blue = online, gold when not stated. */
const tone = (delivery?: ContinuingCourse["delivery"]) =>
  delivery === "On campus" ? "bg-cardinal" : delivery === "Online" ? "bg-slate" : "bg-gold";

function CourseCard({ course }: { course: ContinuingCourse }) {
  const Icon = COURSE_ICONS[course.title] ?? BookOpen;
  return (
    <li className="relative flex min-h-16 items-center gap-4 overflow-hidden rounded-xl border border-line bg-paper-2/60 py-2 pl-4 pr-4 shadow-[0_2px_6px_-3px_rgb(14_23_41/0.25)]">
      <span aria-hidden className={cn("absolute inset-y-0 left-0 w-1.5", tone(course.delivery))} />
      <span aria-hidden className="grid h-12 w-14 shrink-0 place-items-center rounded-lg bg-ink/[0.06] text-ink">
        <Icon className="h-6 w-6" strokeWidth={1.5} />
      </span>
      <span className="min-w-0 flex-1 font-display text-lg leading-snug text-ink xl:text-xl">
        {course.title}
        {course.delivery && <span className="sr-only"> ({course.delivery})</span>}
        <ReviewFlag refs={course.review} className="ml-2" />
      </span>
      {course.delivery && <span aria-hidden className={cn("h-2.5 w-2.5 shrink-0 rounded-full", tone(course.delivery))} />}
    </li>
  );
}

/** Curved lower edge of the photo: a ribbon in the campus colour above the card colour. */
function PhotoWave() {
  return (
    <svg aria-hidden viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-14 w-full sm:h-20 lg:h-28">
      <path d="M0 40C140 -10 270 2 420 32C640 72 820 88 960 84C1080 78 1150 46 1200 8V120H0Z" fill="var(--campus-action)" />
      <path d="M0 72C140 4 270 6 420 34C640 74 820 90 960 88C1080 86 1150 66 1200 38V120H0Z" fill="var(--card)" />
    </svg>
  );
}

/**
 * Continuing education — one panel in the selected university's colour: a sidebar with the institution timeline,
 * and the selected institution's photo, logo, details and coursework cards on the right.
 * Deep links (#cont-stanford, #cont-berkeley, #cont-sjsu) select the matching tab.
 */
export function ContinuingEducation() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const e = continuing[active];
  const hasDelivery = e.courses.some((c) => c.delivery);
  const deliveries = Array.from(new Set(e.courses.map((c) => c.delivery).filter(Boolean)));

  // Select the tab named in the URL hash (e.g. from the "Studied at" logos).
  const syncFromHash = useCallback(() => {
    const id = window.location.hash.match(/^#cont-([a-z0-9-]+)$/)?.[1];
    const i = continuing.findIndex((x) => x.id === id);
    if (i >= 0) setActive(i);
  }, []);
  useEffect(() => {
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [syncFromHash]);

  const onKeyDown = (ev: KeyboardEvent<HTMLDivElement>) => {
    const last = continuing.length - 1;
    const next = { ArrowDown: active + 1, ArrowRight: active + 1, ArrowUp: active - 1, ArrowLeft: active - 1, Home: 0, End: last }[ev.key];
    if (next === undefined) return;
    ev.preventDefault();
    const i = (next + continuing.length) % continuing.length;
    setActive(i);
    tabs.current[i]?.focus();
  };

  const place = [e.type, e.location].filter(Boolean).join(" · ");

  return (
    <SectionShell id="continuing" labelledBy="continuing-title" className="pt-0 sm:pt-0">
      <SectionHeader index="04" eyebrow="Non-degree study" id="continuing-title" title={<>Continuing Education &amp; <em className="text-gold-ink">Professional Development</em></>}>
        Courses, summer programs and continuing studies taken alongside degree programs. None of these is a degree.
      </SectionHeader>

      <Reveal className="mt-12">
        <div className="relative rounded-2xl xl:-mx-6 2xl:-mx-24 border border-line bg-card shadow-[0_1px_2px_rgb(14_23_41/0.04),0_12px_32px_-18px_rgb(14_23_41/0.18)]">
          {/* Deep-link targets for #cont-<id> */}
          {continuing.map((x) => <span key={x.id} id={`cont-${x.id}`} aria-hidden className="absolute top-0 scroll-mt-28" />)}

          <div data-campus={e.id} className="grid grid-cols-1 overflow-hidden rounded-[inherit] md:min-h-[46rem] md:grid-cols-[15rem_1fr] lg:grid-cols-[18rem_1fr] 2xl:grid-cols-[21rem_1fr]">
            {/* Institution tabs */}
            <div className="relative isolate overflow-hidden bg-campus px-5 transition-colors duration-300 py-6 text-ivory sm:px-8 md:px-4 md:py-10 lg:px-5 lg:py-12">
              <span aria-hidden className="absolute inset-x-0 top-0 -z-10 h-96 bg-linear-to-b from-black/45 to-transparent" />
              <CampusScene id={e.orgId} className="absolute inset-x-0 bottom-0 -z-10 hidden h-80 w-full md:block lg:h-96" />
              <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] lg:text-sm">
                <GraduationCap className="h-6 w-6 shrink-0 lg:h-7 lg:w-7" strokeWidth={1.5} aria-hidden />Education
                <span aria-hidden className="h-px flex-1 bg-ivory/40" />
              </p>
              <div role="tablist" aria-label="Institutions" aria-orientation="vertical" onKeyDown={onKeyDown}
                className="mt-5 flex flex-col gap-1 md:mt-8 md:gap-3">
                {continuing.map((x, i) => {
                  const selected = i === active;
                  return (
                    <button key={x.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`cont-tab-${x.id}`}
                      aria-selected={selected} aria-controls="cont-panel" tabIndex={selected ? 0 : -1} onClick={() => setActive(i)}
                      className={cn(
                        "relative flex min-h-12 items-center py-2.5 pl-11 pr-2 text-left font-display text-lg leading-snug transition-colors lg:pl-12 2xl:text-xl",
                        selected ? "text-campus-name" : "text-ivory/90 hover:text-ivory",
                      )}>
                      {/* Timeline: line to the next institution, then the marker */}
                      {i < continuing.length - 1 && <span aria-hidden className="absolute -bottom-1 left-[15px] top-1/2 w-0.5 bg-ivory/70 md:-bottom-3" />}
                      {i > 0 && <span aria-hidden className="absolute bottom-1/2 left-[15px] top-0 w-0.5 bg-ivory/70" />}
                      {selected && <m.span layoutId="cont-tab-pill" aria-hidden className="absolute inset-y-0 left-4 right-0 rounded-full bg-ivory shadow-[0_6px_18px_-8px_rgb(0_0_0/0.6)]" />}
                      <span aria-hidden className={cn("absolute top-1/2 -translate-y-1/2 rounded-full border-ivory bg-campus", selected ? "left-0 h-8 w-8 border-[3px] ring-2 ring-inset ring-campus-name" : "left-2 h-4 w-4 border-2")} />
                      <span className="relative">{x.institution}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected institution */}
            <div id="cont-panel" role="tabpanel" aria-labelledby={`cont-tab-${e.id}`} tabIndex={0} className="relative isolate min-w-0 focus:outline-none">
              <svg aria-hidden viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 -z-10 h-20 w-full text-ink lg:h-28">
                <path d="M0 40C160 0 300 14 460 44S800 -4 940 34S1130 50 1200 36V120H0Z" fill="currentColor" opacity="0.035" />
                <path d="M0 62C180 60 340 112 560 108S940 56 1200 58V120H0Z" fill="currentColor" opacity="0.05" />
              </svg>
              <AnimatePresence mode="wait" initial={false}>
                <m.div key={e.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                  <div className="group relative h-48 overflow-hidden sm:h-64 lg:h-[21rem]">
                    <PhotoBackdrop orgId={e.orgId} className="[mask-image:none]" />
                    <PhotoWave />
                  </div>

                  <div className="px-5 pb-10 sm:px-8 lg:px-10 lg:pb-14">
                    <header className="relative -mt-8 flex flex-col items-start gap-4 sm:-mt-8 sm:flex-row sm:items-end sm:gap-6 lg:-mt-16 lg:pl-8">
                      <OrganizationLogo id={e.orgId} size="xl" decorative className={cn("rounded-2xl shadow-[0_10px_28px_-10px_rgb(14_23_41/0.55)]", assetsById[e.orgId]?.aspect === "wide" ? "lg:h-32 lg:w-56" : "lg:h-32 lg:w-32")} />
                      <div className="min-w-0 sm:border-l sm:border-line-strong sm:pl-6">
                        <h3 className="font-display text-3xl leading-tight text-campus-name lg:text-[2.6rem] dark:text-ink">{e.institution}</h3>
                        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-muted lg:text-lg">
                          <span className="whitespace-nowrap">{e.period}</span>
                          <span aria-hidden className="h-4 w-px bg-line-strong" />
                          <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 shrink-0" aria-hidden />{place}</span>
                        </p>
                        <ReviewFlag refs={e.review} className="mt-2" />
                      </div>
                    </header>

                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 lg:mt-10">
                      <h4 className="font-mono text-xs uppercase tracking-[0.18em] text-ink-soft lg:text-sm">Selected Coursework</h4>
                      <span aria-hidden className="hidden h-px flex-1 bg-line-strong sm:block" />
                      {hasDelivery && (
                        <ul className="flex divide-x divide-line-strong text-sm text-muted" aria-label="Legend">
                          {deliveries.map((d) => (
                            <li key={d} className="flex items-center gap-2 px-3 first:pl-0 last:pr-0">
                              <span aria-hidden className={cn("h-3 w-3 rounded-full", tone(d))} />{d}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <ul style={{ "--rows": Math.ceil(e.courses.length / 2) } as CSSProperties}
                      className="mt-5 grid grid-cols-1 gap-3 lg:grid-flow-col lg:grid-cols-2 lg:gap-x-6 lg:[grid-template-rows:repeat(var(--rows),auto)]">
                      {e.courses.map((c) => <CourseCard key={c.title} course={c} />)}
                    </ul>

                    {/* An odd number of courses leaves the last right-hand cell free for the button. */}
                    <p className={cn("mt-7 flex justify-end", e.courses.length % 2 === 1 && "lg:-mt-14")}>
                      <a href={DETAILS_HREF} target="_blank" rel="noopener noreferrer"
                        className="group relative inline-flex items-center gap-2 rounded-full bg-campus-action px-7 py-3 font-medium text-white shadow-[0_8px_20px_-10px_rgb(0_0_0/0.6)] transition-[filter] hover:brightness-115">
                        View course details<span className="sr-only"> in the Academic CV (PDF, opens in a new tab)</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                      </a>
                    </p>
                  </div>
                </m.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Reveal>
    </SectionShell>
  );
}
