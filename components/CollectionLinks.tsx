import Link from "next/link";
import type { Collection } from "@/lib/collections";

/** Rows of links to tag and chain pages, each with its number of servers. */
export function CollectionLinks({
  groups,
}: {
  groups: { label: string; items: Collection[] }[];
}) {
  return (
    <div className="flex flex-col gap-4">
      {groups
        .filter((group) => group.items.length > 0)
        .map((group) => (
          <nav
            key={group.label}
            aria-label={group.label}
            className="flex flex-wrap items-center gap-x-2.5 gap-y-2.5"
          >
            <span className="pm-eyebrow mr-1.5 text-faint">{group.label}</span>
            {group.items.map((item) => (
              <Link key={item.path} href={item.path} className="pm-chip">
                {item.label}
                <span className="font-mono text-xs text-faint">
                  {item.mcps.length}
                </span>
              </Link>
            ))}
          </nav>
        ))}
    </div>
  );
}
