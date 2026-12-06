import { usd } from "./format";

/** paidmcp-client's default spend controls, in US dollars. */
export const CAPS = {
  perCall: 0.25,
  session: 5,
  daily: 10,
  confirmAbove: 0.05,
};

/** The settings as they appear in ~/.paidmcp/config.json. */
export const CAP_SETTINGS = [
  {
    key: "maxPerCallUsdt",
    value: CAPS.perCall,
    meaning: "Never pay more than this for one call",
  },
  {
    key: "maxSessionUsdt",
    value: CAPS.session,
    meaning: "Total per running proxy",
  },
  {
    key: "maxDailyUsdt",
    value: CAPS.daily,
    meaning: "Total per UTC day on this machine",
  },
  {
    key: "confirmAboveUsdt",
    value: CAPS.confirmAbove,
    meaning: "Payments at or above this need your approval",
  },
];

export type CapOutcome = "auto" | "confirm" | "refused";

/** What the default caps do with a call at this price. */
export function capOutcome(pricePerCall: number): CapOutcome {
  if (pricePerCall > CAPS.perCall) return "refused";
  if (pricePerCall >= CAPS.confirmAbove) return "confirm";
  return "auto";
}

/** A short mark for a price list. A tool that is paid automatically has none. */
export const CAP_MARKS: Record<CapOutcome, string | null> = {
  auto: null,
  confirm: "asks first",
  refused: "over default cap",
};

const outcomePhrase: Record<CapOutcome, (plural: boolean) => string> = {
  auto: (plural) => `${plural ? "run" : "runs"} without a prompt`,
  confirm: (plural) =>
    `${plural ? "ask" : "asks"} you first (${usd(CAPS.confirmAbove)} or more)`,
  refused: (plural) =>
    `${plural ? "are" : "is"} over the ${usd(CAPS.perCall)} per-call cap`,
};

/** How the default caps treat a server's tool prices, in one sentence. */
export function capsSummary(prices: number[]): string {
  const outcomes = prices.map(capOutcome);
  const groups = (["auto", "confirm", "refused"] as const)
    .map((outcome) => ({
      outcome,
      count: outcomes.filter((item) => item === outcome).length,
    }))
    .filter((group) => group.count > 0);

  if (groups.length === 1) {
    const { outcome, count } = groups[0];
    const subject = count === 1 ? "this tool" : `all ${count} tools`;
    return `With the default caps, ${subject} ${outcomePhrase[outcome](count > 1)}.`;
  }
  const parts = groups.map(
    ({ outcome, count }) => `${count} ${outcomePhrase[outcome](count > 1)}`,
  );
  return `With the default caps, ${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}.`;
}

/** The caps in one sentence, for FAQs and summaries. */
export const capsSentence = `${usd(CAPS.perCall)} per call, ${usd(CAPS.session)} per session and ${usd(CAPS.daily)} per day by default, with approval required at ${usd(CAPS.confirmAbove)} or more`;

/** How many calls at this price fit in the default daily cap. */
export function callsPerDailyCap(pricePerCall: number): number {
  return Math.floor(CAPS.daily / pricePerCall + 1e-9);
}
