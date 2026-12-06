import { describe, expect, it } from "vitest";
import { CAPS } from "./caps";
import { pricingGuide, pricingRules } from "./content/pricing";
import { mcps } from "./directory";
import type { Mcp } from "./format";
import { markdownFor } from "./markdown";
import { median, priceSurvey, survey, topicPrices } from "./pricing";

const listing = (id: string, prices: number[], trialSupported = false) =>
  ({
    id,
    trialSupported,
    tools: prices.map((priceUsdt, index) => ({
      name: `tool_${index}`,
      description: "",
      priceUsdt,
    })),
  }) as Mcp;

describe("median", () => {
  it("is the middle price, and the lower middle of an even count", () => {
    expect(median([0.05, 0.001, 0.01])).toBe(0.01);
    expect(median([0.05, 0.001, 0.01, 0.02])).toBe(0.01);
    expect(median([0.5])).toBe(0.5);
  });
});

describe("the price survey", () => {
  const sample = priceSurvey([
    listing("a", [0.001, 0.005, 0.01], true),
    listing("b", [0.02, 0.049, CAPS.confirmAbove, CAPS.perCall]),
    listing("c", [0.3, 5]),
  ]);

  it("puts every tool in exactly one band", () => {
    expect(sample.bands.map((band) => band.tools)).toEqual([1, 2, 2, 2, 2]);
    expect(sample.bands.reduce((sum, band) => sum + band.tools, 0)).toBe(
      sample.tools,
    );
  });

  it("draws the bands where the default caps change what happens", () => {
    expect(sample.bands.map((band) => band.outcome)).toEqual([
      "auto",
      "auto",
      "auto",
      "confirm",
      "refused",
    ]);
    expect(sample.outcomes).toEqual({ auto: 5, confirm: 2, refused: 2 });
  });

  it("counts servers, trials and the price range", () => {
    expect(sample).toMatchObject({
      servers: 3,
      tools: 9,
      low: 0.001,
      median: 0.049,
      high: 5,
      trialServers: 1,
    });
  });
});

describe("the pricing guide", () => {
  it("counts every listed tool once", () => {
    const tools = mcps.reduce((sum, mcp) => sum + mcp.tools.length, 0);
    expect(survey.tools).toBe(tools);
    expect(survey.bands.reduce((sum, band) => sum + band.tools, 0)).toBe(tools);
    expect(
      survey.outcomes.auto + survey.outcomes.confirm + survey.outcomes.refused,
    ).toBe(tools);
  });

  it("has a description that fits a search result", () => {
    expect(pricingGuide.metaTitle.length).toBeLessThanOrEqual(62);
    expect(pricingGuide.summary.length).toBeGreaterThanOrEqual(90);
    expect(pricingGuide.summary.length).toBeLessThanOrEqual(175);
  });

  it("says the same in Markdown as on the page", () => {
    const page = markdownFor(["pricing"]) ?? "";
    for (const band of survey.bands) {
      expect(page).toContain(`| ${band.label} | ${band.tools} |`);
    }
    for (const topic of topicPrices) {
      expect(page).toContain(`[${topic.label}](`);
    }
    for (const rule of pricingRules(survey)) {
      expect(page).toContain(`**${rule.title}.** ${rule.body}`);
    }
  });
});
