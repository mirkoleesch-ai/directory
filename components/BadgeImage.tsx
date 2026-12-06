import { badgePath } from "@/lib/badge";

/** A listing's README badge, as readers of that README will see it. */
export function BadgeImage({ id }: { id: string }) {
  return (
    // A 20px SVG served by this site: next/image would add nothing.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={badgePath(id)} alt="PaidMCP badge" height={20} />
  );
}
