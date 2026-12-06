import "server-only";
import { capOutcome, type CapOutcome } from "./caps";
import { tagCollections } from "./collections";
import { mcps } from "./directory";
import { type Mcp } from "./format";

/**
 * What the listed tools cost, worked out from directory.json at build time,
 * so the pricing guide never quotes a number the directory does not hold.
 */

/** The middle price. With an even count, the lower of the two middle ones. */
export function median(prices: number[]): number {
  const sorted = [...prices].sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) / 2)];
}

export type PriceBand = {
  label: string;
  /** What paidmcp-client's default caps do with a price in this band. */
  outcome: CapOutcome;
  tools: number;
  /** Whole percent of all listed tools. */
  share: number;
};

/**
 * The bands follow the default caps: the first three are paid without a
 * prompt, the fourth asks first and the last is over the per-call cap.
 */
const BANDS: {
  label: string;
  outcome: CapOutcome;
  holds: (price: number) => boolean;
}[] = [
  {
    label: "$0.001 or less",
    outcome: "auto",
    holds: (price) => price <= 0.001,
  },
  {
    label: "over $0.001, up to $0.01",
    outcome: "auto",
    holds: (price) => price > 0.001 && price <= 0.01,
  },
  {
    label: "over $0.01, under $0.05",
    outcome: "auto",
    holds: (price) => price > 0.01 && capOutcome(price) === "auto",
  },
  {
    label: "$0.05 to $0.25",
    outcome: "confirm",
    holds: (price) => capOutcome(price) === "confirm",
  },
  {
    label: "over $0.25",
    outcome: "refused",
    holds: (price) => capOutcome(price) === "refused",
  },
];

export type PriceSurvey = {
  servers: number;
  tools: number;
  low: number;
  median: number;
  high: number;
  bands: PriceBand[];
  /** Tools per outcome under the default caps. */
  outcomes: Record<CapOutcome, number>;
  /** Servers whose listing offers free trial calls. */
  trialServers: number;
};

export function priceSurvey(listings: Mcp[]): PriceSurvey {
  const prices = listings.flatMap((mcp) =>
    mcp.tools.map((tool) => tool.priceUsdt),
  );
  const count = (holds: (price: number) => boolean) =>
    prices.filter(holds).length;
  const bands = BANDS.map(({ label, outcome, holds }) => {
    const tools = count(holds);
    return {
      label,
      outcome,
      tools,
      share: Math.round((tools / prices.length) * 100),
    };
  });
  return {
    servers: listings.length,
    tools: prices.length,
    low: Math.min(...prices),
    median: median(prices),
    high: Math.max(...prices),
    bands,
    outcomes: {
      auto: count((price) => capOutcome(price) === "auto"),
      confirm: count((price) => capOutcome(price) === "confirm"),
      refused: count((price) => capOutcome(price) === "refused"),
    },
    trialServers: listings.filter((mcp) => mcp.trialSupported).length,
  };
}

export const survey = priceSurvey(mcps);

export type TopicPrices = {
  label: string;
  path: string;
  tools: number;
  median: number;
  low: number;
  high: number;
};

/** The same figures per topic page, in the order the topic pages are listed. */
export const topicPrices: TopicPrices[] = tagCollections.map((collection) => {
  const prices = collection.mcps.flatMap((mcp) =>
    mcp.tools.map((tool) => tool.priceUsdt),
  );
  return {
    label: collection.label,
    path: collection.path,
    tools: prices.length,
    median: median(prices),
    low: Math.min(...prices),
    high: Math.max(...prices),
  };
});
