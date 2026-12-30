import { useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/Container";
import { placePhotos } from "@/data/photoManifest";
import { setPageMeta } from "@/utils/meta";

const credited = placePhotos.filter((ph) => ph.license);
const sourceUrl = (source: string) => source.match(/https:\/\/\S+$/)?.[0];

/** Attribution required by the photos' Creative Commons licences. Linked from the footer; do not remove. */
export function PhotoCreditsPage() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    setPageMeta("Photo credits | Siddharth Manchanda", "Credits and licences for the campus and location photos used on this site.");
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <Container className="py-28 sm:py-32">
      <a href="#top" className="link-underline inline-flex items-center gap-2 text-sm text-teal"><ArrowLeft className="h-4 w-4" aria-hidden />Back to portfolio</a>
      <h1 ref={headingRef} tabIndex={-1} className="mt-8 font-display text-4xl text-ink focus:outline-none sm:text-5xl">Photo credits</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted">
        Campus and location photos via Wikimedia Commons, cropped and tinted. Article images are the articles’ own cover images.
      </p>
      <ul className="mt-10 max-w-3xl divide-y divide-line border-y border-line">
        {credited.map((ph) => (
          <li key={ph.id} className="py-4 text-sm leading-relaxed text-muted">
            <a className="link-underline text-ink" href={sourceUrl(ph.source)} target="_blank" rel="noopener noreferrer">{ph.subject}</a>
            {" — "}{ph.author},{" "}
            <a className="link-underline hover:text-ink" href={ph.licenseUrl} target="_blank" rel="noopener noreferrer">{ph.license}</a>
          </li>
        ))}
      </ul>
    </Container>
  );
}
