import { brand } from "./brand";
import { money, priceBounds, type Mcp } from "./format";
import { SITE_NAME, SITE_URL } from "./site";
import { escapeXml } from "./xml";

/**
 * The badge a listed server can show in its README: "PaidMCP | from $0.001
 * per call". It has the size and shape of the common README badges, so it
 * sits in a row with them.
 */

const HEIGHT = 20;
const PAD = 7;
/** Average width of a character of 11px Verdana, the usual badge font. */
const CHAR_WIDTH = 6.6;

const textWidth = (text: string) => Math.round(text.length * CHAR_WIDTH);

/** A two-part badge. Each text is set to its computed width in any font. */
export function badgeSvg(label: string, message: string): string {
  const left = textWidth(label) + PAD * 2;
  const right = textWidth(message) + PAD * 2;
  const width = left + right;
  const text = (value: string, x: number, fill: string) =>
    `<text x="${x}" y="14" fill="${fill}" textLength="${textWidth(value)}" lengthAdjust="spacingAndGlyphs">${escapeXml(value)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEIGHT}" role="img" aria-label="${escapeXml(`${label}: ${message}`)}">
  <title>${escapeXml(`${label}: ${message}`)}</title>
  <clipPath id="r"><rect width="${width}" height="${HEIGHT}" rx="3"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="${left}" height="${HEIGHT}" fill="${brand.ink}"/>
    <rect x="${left}" width="${right}" height="${HEIGHT}" fill="${brand.lime}"/>
  </g>
  <g font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
    ${text(label, PAD, brand.text)}
    ${text(message, left + PAD, brand.ink)}
  </g>
</svg>
`;
}

/** "$0.010 per call", or "from $0.001 per call" when prices differ. */
export function badgeMessage(mcp: Pick<Mcp, "tools">): string {
  const { low, high } = priceBounds(mcp.tools);
  return `${low === high ? "" : "from "}${money(low)} per call`;
}

export const listingBadge = (mcp: Pick<Mcp, "tools">) =>
  badgeSvg(SITE_NAME, badgeMessage(mcp));

export const badgePath = (id: string) => `/badge/${id}.svg`;

/** The Markdown a maintainer pastes into a README. */
export const badgeMarkdown = (id: string) =>
  `[![Listed on ${SITE_NAME}](${SITE_URL}${badgePath(id)})](${SITE_URL}/mcp/${id})`;
