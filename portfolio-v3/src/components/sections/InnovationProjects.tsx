import { useMemo, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowRight, Leaf, Play, Search, Sparkles, X } from "lucide-react";
import { SectionShell } from "@/components/Container";
import { SectionHeader } from "@/components/SectionHeader";
import { Reveal } from "@/components/Reveal";
import { OrganizationLogo } from "@/components/OrganizationLogo";
import { ReviewFlag, REVIEW_MODE } from "@/components/ReviewFlag";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectLinks } from "@/components/projects/ProjectLinks";
import { visibleProjects } from "@/data/projects";
import { PROJECT_CATEGORIES, type ProjectCategory, type ProjectItem } from "@/types/content";
import { projectHref } from "@/utils/router";
import { cn } from "@/utils/cn";

const all = visibleProjects(REVIEW_MODE);

/** Flagship screenshot. When the project has a video file, clicking the picture plays it in place. */
function FlagshipMedia({ shot, video }: { shot: ProjectItem["screenshots"][number]; video: ProjectItem["video"] }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const image = (
    <img src={shot.src} srcSet={shot.thumb ? `${shot.thumb} 480w, ${shot.src} 1440w` : undefined} sizes="(min-width: 1024px) 55vw, 100vw" alt={shot.alt} width={1440} height={900} loading="lazy" decoding="async" className="h-full w-full object-cover" />
  );
  // play() runs inside the click so browsers allow sound; nothing downloads before that.
  const start = () => {
    setPlaying(true);
    void ref.current?.play().catch(() => { /* native controls stay available */ });
    ref.current?.focus();
  };
  return (
    <figure className="relative">
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-black shadow-2xl ring-1 ring-white/10">
        {video && (
          <video ref={ref} src={video.src} controls playsInline preload="none" tabIndex={playing ? 0 : -1} aria-hidden={!playing} aria-label={video.title} className="absolute inset-0 h-full w-full" />
        )}
        {!video && image}
        {video && !playing && (
          <button type="button" onClick={start} aria-label={`Play video: ${video.title}`} className="group absolute inset-0 cursor-pointer focus-visible:outline-none">
            {image}
            <span className="absolute inset-0 grid place-items-center bg-navy/10 transition-colors group-hover:bg-navy/20">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 text-navy shadow-xl ring-1 ring-black/10 transition-transform group-hover:scale-105 group-focus-visible:ring-4 group-focus-visible:ring-gold sm:h-20 sm:w-20">
                <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" aria-hidden />
              </span>
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 font-mono text-[0.7rem] uppercase tracking-widest text-white/60">{playing && video ? video.title : shot.caption}</figcaption>
    </figure>
  );
}

function Flagship() {
  const p = all.find((x) => x.flagship)!;
  const [hero, ...rest] = p.screenshots;
  const thumbs = rest.filter((s) => /prototype|dashboard|app/i.test(s.caption)).slice(0, 3);
  return (
    <Reveal className="mt-14">
      <article aria-labelledby="flagship-title" className="card overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col p-7 sm:p-10 lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold-ink"><Sparkles className="h-3.5 w-3.5" aria-hidden />Flagship innovation project</span>
              <ReviewFlag refs={p.review} />
            </div>
            <OrganizationLogo id="fixloop" size="lg" decorative bare className="mt-6 h-12 w-40" />
            <h3 id="flagship-title" className="sr-only">{p.name}</h3>
            <p className="mt-3 font-display text-3xl italic leading-tight text-gold-ink">{p.tagline}</p>
            <p className="mt-5 leading-relaxed text-ink-soft">{p.summary}</p>
            <p className="mt-5 flex items-start gap-2 rounded-xl bg-paper-2 p-4 text-sm text-ink-soft">
              <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden />
              <span>{p.extra?.sustainability}</span>
            </p>
            <div className="mt-6"><ProjectLinks links={p.links} compact /></div>
            <a href={projectHref(p.slug)} className="group mt-8 inline-flex items-center gap-2 self-start rounded-full border border-gold px-5 py-2.5 text-sm font-medium text-ink hover:bg-gold/10">
              Full case study: problem, journey, business model <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </a>
          </div>
          <div className="relative flex flex-col justify-center bg-navy p-6 sm:p-10 lg:col-span-7">
            <span aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(212_176_106/0.22),transparent_60%)]" />
            <FlagshipMedia shot={hero} video={p.video} />
            <ul className="relative mt-5 grid grid-cols-3 gap-3">
              {thumbs.map((t) => (
                <li key={t.src}>
                  <img src={t.thumb ?? t.src} alt={t.alt} width={480} height={270} loading="lazy" decoding="async" className="aspect-video w-full rounded-md object-cover ring-1 ring-white/10" />
                  <p className="mt-1.5 text-[0.65rem] leading-tight text-white/60">{t.caption}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

/** Innovation & Projects: flagship feature, category filters, search and project cards. */
export function InnovationProjects() {
  const [category, setCategory] = useState<ProjectCategory | "All">("All");
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all
      .filter((p) => category === "All" || p.categories.includes(category))
      .filter((p) => !q || [p.name, p.tagline, p.summary, p.type, ...p.tools, ...p.categories].some((f) => f.toLowerCase().includes(q)))
      .sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  }, [category, query]);

  return (
    <SectionShell id="projects" labelledBy="projects-title">
      <SectionHeader index="05" eyebrow="Innovation & Projects" id="projects-title" title={<>AI, strategy and sustainability — <em className="text-gold-ink">built, not just planned.</em></>}>
        Academic projects, personal prototypes, professional work and case studies. Each one is labelled for what it is, and prototypes are kept separate from proposed features.
      </SectionHeader>

      <Flagship />

      <div className="mt-16 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p id="proj-cat-label" className="eyebrow">Filter by category</p>
          <div role="group" aria-labelledby="proj-cat-label" className="mt-2 flex flex-wrap gap-2">
            {(["All", ...PROJECT_CATEGORIES] as const).map((c) => {
              const count = c === "All" ? all.length : all.filter((p) => p.categories.includes(c)).length;
              return (
                <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)}
                  className={cn("rounded-full border px-3.5 py-2 text-sm transition-colors", category === c ? "border-ink bg-ink text-paper" : "border-line-strong text-ink-soft hover:border-gold")}>
                  {c} <span className="opacity-80">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="lg:col-span-4">
          <label htmlFor="proj-search" className="eyebrow">Search projects</label>
          <div className="relative mt-2">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input id="proj-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. Excel Solver, sustainability…"
              className="w-full rounded-full border border-line-strong bg-card py-3 pl-11 pr-11 text-ink placeholder:text-muted focus:border-gold focus:outline-none" />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear project search" className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink">
                <X className="h-4 w-4" aria-hidden />
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="mt-6 text-sm text-muted" aria-live="polite">Showing {results.length} of {all.length} projects</p>

      {results.length ? (
        <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {results.map((p) => (
              <m.li key={p.slug} layout initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.25 }}>
                <ProjectCard p={p} />
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <div className="card mt-6 p-10 text-center">
          <p className="font-display text-2xl text-ink">No projects match.</p>
          <button type="button" onClick={() => { setQuery(""); setCategory("All"); }} className="link-underline mt-3 text-teal">Reset filters</button>
        </div>
      )}
    </SectionShell>
  );
}
