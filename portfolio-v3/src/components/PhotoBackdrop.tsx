import { photoFor } from "@/data/photoManifest";
import { cn } from "@/utils/cn";

/**
 * Decorative campus / workplace photo that fills its (relatively positioned) parent
 * and fades to transparent (masked, so no edge line) at the bottom, so text placed below stays legible
 * in both light and dark mode. Renders nothing when the organization has no photo.
 */
export function PhotoBackdrop({ orgId, className }: { orgId: string; className?: string }) {
  const photo = photoFor(orgId);
  if (!photo) return null;
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,black_45%,transparent_90%)]", className)}>
      <img
        src={photo.src}
        alt=""
        width={1280}
        height={720}
        loading="lazy"
        decoding="async"
        style={{ objectPosition: photo.position ?? "center" }}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-navy/5 to-navy/15" />
    </div>
  );
}
