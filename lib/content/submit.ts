import { badgeMarkdown } from "../badge";
import { LIMITS } from "../listing-rules.mjs";
import { GITHUB } from "../site";
import type { GuideMeta, Step } from "./types";

export const submitGuide: GuideMeta & { lead: string } = {
  metaTitle: "Submit your paid MCP server",
  title: "Submit a listing",
  summary:
    "List your x402 MCP server in the PaidMCP directory with one pull request against directory.json. CI connects to your endpoint and tells you what to fix.",
  covers: "entry format, listing rules and what CI checks",
  lead: "Fill in the form, copy the entry into directory.json and open a PR. CI connects to your endpoint and tells you exactly what to fix.",
};

export const CHECK_COMMAND = "pnpm run check:endpoints -- --id";

export const submitSteps: Step[] = [
  {
    title: "Fork paidmcp/directory",
    body: "One pull request per listing keeps reviews quick.",
    link: { label: "Fork the directory", href: `${GITHUB.directory}/fork` },
  },
  {
    title: "Paste your entry",
    body: "Add it to the mcps array in directory.json. Leave other entries as they are.",
  },
  {
    title: "Run the endpoint check",
    body: "The same check CI runs, on your machine first.",
    code: `${CHECK_COMMAND} <your-id>`,
    lang: "bash",
  },
  {
    title: "Open the PR",
    body: "The template asks for your endpoint, a maintainer contact and the check output.",
    link: {
      label: "Open a pull request",
      href: `${GITHUB.directory}/compare`,
    },
  },
];

/** The listing rules in words. The numbers come from lib/listing-rules.mjs. */
export const listingRules = [
  "endpoint is the HTTPS base URL. Clients connect to <endpoint>/mcp, so do not include /mcp.",
  `chains lists only chains your endpoint accepts payment on, at most ${LIMITS.maxChains}, from chains.json.`,
  `tools lists paid tools only, at most ${LIMITS.maxTools}, with names matching your live tools/list. priceUsdt is the price per call in US dollars, at most $${LIMITS.maxPriceUsdt}.`,
  `Up to ${LIMITS.maxTags} tags, each a lowercase slug like developer-tools. id is a lowercase slug too.`,
  "Only the documented fields are accepted. Put maintainer contact in the PR and your project README.",
];

export const beforeSubmit = [
  "A working HTTPS endpoint that serves MCP at /mcp.",
  "An unpaid call returns a valid x402 payment request.",
  "A README with setup steps and pricing details.",
  "Sensible per-call pricing, listed for paid tools only.",
  "A maintainer contact in the PR and in your README.",
];

export const ciChecks = [
  {
    name: "validate:data",
    body: "The listing rules: fields, chains, tags, tool limits and id.",
  },
  {
    name: "check:endpoints",
    body: "Connects to your server, matches every listed tool and confirms it really reads payments.",
  },
  {
    name: "format:check and build",
    body: "Prettier formatting and a full production build of the site.",
  },
];

export const afterMerge =
  "After merge, every listing is re-checked daily. Listings whose endpoint stops responding may be removed.";

/** The README badge every listing gets, at /badge/<id>.svg. */
export const listingBadgeCopy = {
  heading: "Show the listing in your README",
  body: "Every listing has a badge with its lowest price per call. It is rebuilt with the site, so it follows the prices in directory.json, and it links readers to your listing.",
  markdown: badgeMarkdown("<your-id>"),
  /** On a listing page, where the snippet carries that listing's id. */
  maintainer: "Maintain this server? Add the badge to your README.",
};
