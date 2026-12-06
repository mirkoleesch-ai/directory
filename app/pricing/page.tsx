import Link from "next/link";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { CheckList } from "@/components/ui/CheckList";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { PageHero } from "@/components/ui/PageHero";
import { CAP_MARKS } from "@/lib/caps";
import {
  outcomeLabel,
  pricingBands,
  pricingFacts,
  pricingFaq,
  pricingFree,
  pricingGuide,
  pricingRules,
  pricingTopics,
} from "@/lib/content/pricing";
import { money } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { survey, topicPrices } from "@/lib/pricing";
import { faqSchema } from "@/lib/schema";

export const metadata = pageMetadata({
  path: "/pricing",
  title: pricingGuide.metaTitle,
  description: pricingGuide.summary,
});

export default function PricingPage() {
  const widest = Math.max(...survey.bands.map((band) => band.share), 1);

  return (
    <main>
      <JsonLd data={[faqSchema(pricingFaq)]} />

      <PageHero
        eyebrow="Pricing, from the directory's own data"
        title={
          <>
            What paid MCP tools cost,{" "}
            <span className="pm-hl">call by call.</span>
          </>
        }
        lead={pricingGuide.lead}
      >
        <dl className="flex flex-wrap gap-x-9 gap-y-3 text-sm">
          {pricingFacts(survey).map((fact) => (
            <div key={fact.label} className="flex flex-col gap-0.5">
              <dt className="pm-eyebrow text-faint">{fact.label}</dt>
              <dd className="font-mono font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      <section className="pm-section-sm">
        <div className="pm-wrap flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="pm-h2">{pricingBands.heading}</h2>
            <p className="max-w-[68ch] text-15 text-muted">
              {pricingBands.note(survey)}
            </p>
          </div>
          <div className="pm-table-box">
            <table className="pm-table">
              <thead>
                <tr>
                  {pricingBands.columns.map((column) => (
                    <th key={column} scope="col">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {survey.bands.map((band) => (
                  <tr key={band.label}>
                    <td>{band.label}</td>
                    <td>{band.tools}</td>
                    <td>
                      <span className="flex items-center gap-3">
                        <span className="w-9 flex-none">{band.share}%</span>
                        <span
                          className="hidden h-1.5 w-40 flex-none rounded-full bg-surface-2 sm:block"
                          aria-hidden="true"
                        >
                          <span
                            className="block h-full rounded-full bg-accent"
                            style={{
                              width: `${(band.share / widest) * 100}%`,
                            }}
                          />
                        </span>
                      </span>
                    </td>
                    <td>
                      {CAP_MARKS[band.outcome] ? (
                        <span className="pm-badge pm-badge-warn mr-2">
                          {CAP_MARKS[band.outcome]}
                        </span>
                      ) : null}
                      {outcomeLabel[band.outcome]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {topicPrices.length > 0 ? (
        <section className="pm-section-sm border-t border-line bg-surface">
          <div className="pm-wrap flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="pm-h2">{pricingTopics.heading}</h2>
              <p className="max-w-[68ch] text-15 text-muted">
                {pricingTopics.note}
              </p>
            </div>
            <div className="pm-table-box bg-bg">
              <table className="pm-table">
                <thead>
                  <tr>
                    {pricingTopics.columns.map((column) => (
                      <th key={column} scope="col">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {topicPrices.map((topic) => (
                    <tr key={topic.path}>
                      <td>
                        <Link href={topic.path} className="pm-link">
                          {topic.label}
                        </Link>
                      </td>
                      <td>{topic.tools}</td>
                      <td className="font-mono">{money(topic.median)}</td>
                      <td className="font-mono">
                        {topic.low === topic.high
                          ? money(topic.low)
                          : `${money(topic.low)} to ${money(topic.high)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : null}

      <section className="pm-section border-t border-line">
        <div className="pm-wrap flex flex-col gap-7">
          <div className="flex flex-col gap-2">
            <h2 className="pm-h2">Pricing your own tool</h2>
            <p className="max-w-[60ch] text-15 text-muted">
              A price is one line in the template. These are the lines the
              numbers above draw for you.
            </p>
          </div>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {pricingRules(survey).map((rule) => (
              <li
                key={rule.title}
                className="pm-card flex flex-col gap-2.5 p-5.5"
              >
                <h3 className="pm-h3 text-lg">{rule.title}</h3>
                <p className="text-sm leading-normal text-muted">{rule.body}</p>
                {rule.link ? (
                  <ExternalLink
                    href={rule.link.href}
                    className="pm-link text-sm"
                  >
                    {rule.link.label}
                  </ExternalLink>
                ) : null}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-x-3 gap-y-2.5">
            <Link href="/build" className="pm-btn pm-btn-primary">
              Build a paid server
            </Link>
            <Link href="/connect" className="pm-btn">
              Connect with spend caps
            </Link>
          </div>
        </div>
      </section>

      <section className="pm-section-sm border-t border-line bg-surface">
        <div className="pm-wrap flex flex-wrap gap-x-16 gap-y-6">
          <div className="flex flex-[1_1_260px] flex-col gap-2">
            <h2 className="pm-h2">{pricingFree.heading}</h2>
          </div>
          <CheckList
            items={pricingFree.points}
            className="flex min-w-0 flex-[999_1_520px] flex-col gap-4 text-15 leading-normal text-muted"
          />
        </div>
      </section>

      <section className="pm-section-sm border-t border-line">
        <div className="pm-wrap flex flex-wrap gap-x-16 gap-y-6">
          <div className="flex flex-[1_1_260px] flex-col gap-2">
            <h2 className="pm-h2">Questions about price</h2>
          </div>
          <div className="min-w-0 flex-[999_1_520px]">
            <Faq items={pricingFaq} />
          </div>
        </div>
      </section>
    </main>
  );
}
