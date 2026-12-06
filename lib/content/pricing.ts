import { CAPS, type CapOutcome } from "../caps";
import { money, usd } from "../format";
import type { PriceSurvey } from "../pricing";
import type { FaqItem, GuideMeta } from "./types";

export const pricingGuide: GuideMeta & { lead: string } = {
  metaTitle: "MCP tool pricing: what paid tools cost per call",
  title: "What paid MCP tools cost",
  summary:
    "The per-call price of every tool in the PaidMCP directory, how the default spend caps treat each price, and how to price your own MCP tool. PaidMCP is free.",
  covers: "real per-call prices, cap thresholds, pricing your own tool",
  lead: "Every listed tool has a price per call in US dollars. These are the prices in the directory today, how a default wallet treats each one, and what that means when you price your own tool.",
};

/** Coinbase's published x402 facilitator pricing, as the template uses it. */
export const FACILITATOR_FEE = {
  perSettlement: 0.001,
  freePerMonth: 1000,
  /** Below this, the fee takes more than a fifth of each paid call. */
  lowPrice: 0.005,
  source: "https://docs.cdp.coinbase.com/x402/support/faq",
};

const callsFor = (budget: number, price: number) =>
  Math.floor(budget / price + 1e-9).toLocaleString("en-US");

/** The headline figures, in the order the page shows them. */
export function pricingFacts(
  survey: PriceSurvey,
): { label: string; value: string }[] {
  return [
    { label: "Tools priced", value: String(survey.tools) },
    { label: "Median price", value: money(survey.median) },
    { label: "Lowest", value: money(survey.low) },
    { label: "Highest", value: money(survey.high) },
  ];
}

export const pricingBands = {
  heading: "What tools cost today",
  note: (survey: PriceSurvey) =>
    `Counted across the ${survey.tools} tools of the ${survey.servers} listed servers, at the price each listing states. The last column is what paidmcp-client does with that price on its default settings.`,
  columns: ["Price per call", "Tools", "Share", "With default caps"],
};

/** What the default caps do with a price, as a table cell. */
export const outcomeLabel: Record<CapOutcome, string> = {
  auto: "paid without a prompt",
  confirm: "asks the user first",
  refused: "refused until the cap is raised",
};

export const pricingTopics = {
  heading: "Prices by topic",
  note: "The median is the middle price: half of a topic's tools cost that or less.",
  columns: ["Topic", "Tools", "Median", "Range"],
};

export type PricingRule = {
  title: string;
  body: string;
  link?: { label: string; href: string };
};

/** How to price a tool, each rule tied to a number on this page. */
export function pricingRules(survey: PriceSurvey): PricingRule[] {
  return [
    {
      title: `Under ${usd(CAPS.confirmAbove)}, a call is paid without a prompt`,
      body: `paidmcp-client asks its user to approve any payment of ${usd(CAPS.confirmAbove)} or more. ${survey.outcomes.auto} of the ${survey.tools} listed tools sit under that line, so an agent can use them without stopping to ask.`,
    },
    {
      title: `${usd(CAPS.perCall)} is the default ceiling`,
      body: `A call priced above ${usd(CAPS.perCall)} is refused until the user raises maxPerCallUsdt. ${survey.outcomes.refused} listed tools are priced there. If yours is, say what the call delivers in its description, so raising the cap is an easy decision.`,
    },
    {
      title: "Count the calls a default budget buys",
      body: `A default wallet stops at ${usd(CAPS.session)} per session and ${usd(CAPS.daily)} per day. At ${money(0.01)} that is ${callsFor(CAPS.session, 0.01)} calls a session. At ${money(0.1)} it is ${callsFor(CAPS.session, 0.1)}, and at ${money(CAPS.perCall)} it is ${callsFor(CAPS.session, CAPS.perCall)}.`,
    },
    {
      title: "Leave room for the settlement fee",
      body: `Coinbase's facilitator, the template's live default on Base, settles the first ${FACILITATOR_FEE.freePerMonth.toLocaleString("en-US")} payments a month for free and charges ${money(FACILITATOR_FEE.perSettlement)} for each one after that. At a price of ${money(FACILITATOR_FEE.perSettlement)} the fee takes the whole payment. The template warns at startup about any tool under ${money(FACILITATOR_FEE.lowPrice)} when that facilitator is in use. Other facilitators set their own fees.`,
      link: { label: "Coinbase's x402 FAQ", href: FACILITATOR_FEE.source },
    },
    {
      title: "Charge for results, not attempts",
      body: "In the template, a paid tool that fails is never settled, so the caller is not charged. Price the successful call, and keep work that often fails out of a paid tool or make it cheap.",
    },
    {
      title: "Let people try it first",
      body: `The template can give each client free trial calls: 10 by default in test mode and 0 in live mode. ${survey.trialServers} of the ${survey.servers} listed servers offer a free trial, and the directory marks them.`,
    },
  ];
}

export const pricingFree = {
  heading: "What PaidMCP charges: nothing",
  points: [
    "Listing a server in the directory is free.",
    "paidmcp-client and the server template are open source under the MIT licence.",
    "PaidMCP takes no cut and never holds the money. The caller's wallet pays the server's wallet, and the server's facilitator settles the payment on the chain.",
    "The caller needs only the stablecoin. The server's facilitator pays the network fee.",
  ],
};

export const pricingFaq: FaqItem[] = [
  {
    question: "Who sets the price of a tool?",
    answer:
      "The server's owner, per tool, in US dollars. The directory shows the price each listing states. The amount in the server's 402 response is what is actually charged, and paidmcp-client refuses it when it is over your caps.",
  },
  {
    question: "Is there a subscription, a signup or a minimum spend?",
    answer:
      "No. You pay for the calls you make and nothing else. There is no account and no API key: the payment itself is what authorises the call.",
  },
  {
    question: "What do I pay with?",
    answer:
      "Stablecoins, so a price in dollars stays a price in dollars. Each listing shows the chains and tokens it accepts, such as USDC on Base or USDT0 on Plasma.",
  },
  {
    question: "Can a server raise its price after I connect?",
    answer:
      "A server can quote any amount, which is why the caps exist. Every quote is checked against your per-call, session and daily caps before anything is signed, so a higher price can never take more than you allowed.",
  },
];
