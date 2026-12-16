import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { RuknMark } from "@/components/brand/RuknMark";
import { CornerFrame } from "@/components/motion/CornerFrame";

// One column of the selection menu (AGENTS.md §5.5): a tall 3:5 card.
// Top ~60% in the collection colour: index top-start, mark top-end,
// vertical title bottom-start, short description bottom-end. Bottom ~40% photo.
// A click runs the colour-fill transition (onSelect, §5.6); hover draws the RUKN corners (§5.9).
export function SelectionCard({ collection, index, locale, onSelect }) {
  return (
    <li className="sel-col">
      <Link
        href={`/collections/${collection.slug}`}
        onClick={(event) => onSelect(event, index, collection)}
        data-cursor="card"
        className="sel-link focus-corners relative flex h-full flex-col [--focus-color:var(--color-clay)]"
      >
        <CornerFrame className="sel-corners text-clay" />
        <div className={`sel-top relative flex-[3] overflow-hidden text-plaster ${collection.bg}`}>
          <span lang="en" className="sel-index absolute start-sel-pad top-sel-pad font-display text-nav tabular-nums mobile:hidden">
            {String(index + 1).padStart(2, "0")}
          </span>
          <RuknMark className="sel-mark absolute end-sel-pad top-sel-pad size-[max(12px,calc(0.9vw*var(--s)))]" />

          {/* Positioned by a horizontal wrapper: inside vertical-rl, inset-inline-start would mean "top" */}
          <span className="sel-title absolute bottom-sel-pad start-sel-pad">
            <span className="vertical-title block font-display whitespace-nowrap">{collection.title[locale]}</span>
          </span>

          <span className="sel-desc absolute bottom-sel-pad end-sel-pad max-w-[46%] text-end text-nav mobile:hidden">
            {collection.summary[locale]}
          </span>
        </div>

        <div className="sel-photo relative flex-[2] overflow-hidden bg-stone">
          <Image
            src={collection.image}
            alt=""
            fill
            sizes="(max-width: 650px) 22vw, (max-width: 1024px) 20vw, 16vw"
            className="object-cover"
          />
        </div>
      </Link>
    </li>
  );
}
