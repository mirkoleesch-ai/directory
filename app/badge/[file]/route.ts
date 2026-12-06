import { listingBadge } from "@/lib/badge";
import { getMcp, mcps } from "@/lib/directory";

// One badge per listing, at /badge/<id>.svg, built with the site so it
// follows the listing's prices.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return mcps.map((mcp) => ({ file: `${mcp.id}.svg` }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const mcp = file.endsWith(".svg") ? getMcp(file.slice(0, -4)) : undefined;
  if (!mcp) return new Response("Not found", { status: 404 });

  return new Response(listingBadge(mcp), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
