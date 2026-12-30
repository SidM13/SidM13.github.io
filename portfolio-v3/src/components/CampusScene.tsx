import { cn } from "@/utils/cn";

/** One layered conifer: base centre (x, y), height h. */
function tree(x: number, y: number, h: number) {
  const w = h * 0.3;
  return [0, 1, 2, 3]
    .map((i) => {
      const top = y - h + i * h * 0.2;
      const half = w * (0.4 + i * 0.2);
      return `M${x} ${top}L${x + half} ${top + h * 0.38}H${x - half}Z`;
    })
    .join("");
}

/** Simplified campus towers: Hoover Tower, Sather Tower, Tower Hall. Illustrations, not logos. */
const TOWERS: Record<string, { body: string; windows: string }> = {
  stanford: {
    body: "M202 262V120H208V96H252V120H258V262ZM212 96V84H248V96ZM212 84C212 62 222 56 230 54C238 56 248 62 248 84ZM228 54V40H232V54Z",
    windows: "M214 118V106a4 4 0 0 1 8 0V118ZM226 118V106a4 4 0 0 1 8 0V118ZM238 118V106a4 4 0 0 1 8 0V118ZM215 136h4v112h-4ZM228 136h4v112h-4ZM241 136h4v112h-4Z",
  },
  berkeley: {
    body: "M208 262V104H204V98H256V104H252V262ZM210 98V78H250V98ZM212 78L230 30L248 78Z",
    windows: "M214 98V88a4 4 0 0 1 8 0V98ZM226 98V88a4 4 0 0 1 8 0V98ZM238 98V88a4 4 0 0 1 8 0V98ZM217 114h4v134h-4ZM228 114h4v134h-4ZM239 114h4v134h-4Z",
  },
  sjsu: {
    body: "M200 262V112H196V106H264V112H260V262ZM202 106L230 78L258 106ZM150 262V202H200V262ZM260 262V202H306V262ZM146 202L156 190H200V202ZM260 202V190H300L310 202Z",
    windows: "M210 148V126a6 6 0 0 1 12 0V148ZM238 148V126a6 6 0 0 1 12 0V148ZM214 166h6v20h-6ZM240 166h6v20h-6ZM222 262V236a8 8 0 0 1 16 0V262Z",
  },
};

/** Decorative tone-on-tone skyline for the Continuing Education sidebar. */
export function CampusScene({ id, className }: { id: string; className?: string }) {
  const tower = TOWERS[id];
  return (
    <svg aria-hidden viewBox="0 0 320 340" preserveAspectRatio="xMidYMax slice" className={cn("[&_path]:transition-[fill] [&_path]:duration-300", className)}>
      {tower && (
        <>
          <path d={tower.body} fill="var(--campus-soft)" />
          <path d={tower.windows} fill="var(--campus-deep)" opacity="0.65" />
        </>
      )}
      <path d={[tree(66, 268, 140), tree(122, 268, 108), tree(18, 268, 92), tree(298, 268, 88), tree(178, 268, 56), tree(268, 268, 50)].join("")} fill="var(--campus-deep)" />
      <path d="M0 262C60 246 110 256 160 258S270 250 320 262V340H0Z" fill="var(--campus-deep)" />
      <path d="M0 312C90 262 210 252 320 282V340H0Z" fill="var(--campus-soft)" opacity="0.55" />
      <path d="M0 334C100 288 220 282 320 304V340H0Z" fill="var(--campus)" />
    </svg>
  );
}
