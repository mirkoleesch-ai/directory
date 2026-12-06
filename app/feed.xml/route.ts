import { paymentOptions } from "@/lib/chains";
import { home } from "@/lib/content/home";
import { mcps } from "@/lib/directory";
import { mcpPath, priceRange, toolCount } from "@/lib/format";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { escapeXml as escape } from "@/lib/xml";

export const dynamic = "force-static";

/** An Atom feed of the listings, newest first. */
export function GET() {
  const listings = [...mcps].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  const items = listings.map((mcp) => {
    const url = `${SITE_URL}${mcpPath(mcp.id)}`;
    const summary = `${mcp.description} ${toolCount(mcp.tools)}, ${priceRange(mcp.tools)} per call, paid with ${paymentOptions(mcp.chains)}.`;
    return `  <entry>
    <title>${escape(`${mcp.name}: ${mcp.tagline}`)}</title>
    <id>${url}</id>
    <link rel="alternate" href="${url}"/>
    <updated>${mcp.addedAt}T00:00:00Z</updated>
    <author><name>${escape(mcp.author)}</name></author>
${mcp.tags.map((tag) => `    <category term="${escape(tag)}"/>`).join("\n")}
    <summary type="text">${escape(summary)}</summary>
  </entry>`;
  });

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${SITE_NAME}: new paid MCP servers</title>
  <subtitle>${escape(home.summary)}</subtitle>
  <id>${SITE_URL}/</id>
  <link rel="alternate" href="${SITE_URL}/"/>
  <link rel="self" href="${SITE_URL}/feed.xml"/>
  <updated>${listings[0]?.addedAt ?? "2026-01-01"}T00:00:00Z</updated>
${items.join("\n")}
</feed>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/atom+xml; charset=utf-8" },
  });
}
