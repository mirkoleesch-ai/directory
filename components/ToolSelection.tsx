"use client";

import { createContext, useContext, useState } from "react";
import { PaidCall } from "@/components/PaidCall";
import { PriceRow } from "@/components/ui/PriceRow";
import { RangeTotal } from "@/components/ui/RangeTotal";
import { CAP_MARKS, CAPS, callsPerDailyCap, capOutcome } from "@/lib/caps";
import { money, usd, type Tool } from "@/lib/format";

/**
 * The tool a visitor has picked on a listing page. The price list, the sample
 * call and the spend estimate are separate islands that share this choice, so
 * the page around them stays server-rendered.
 */
const Selection = createContext<{
  tools: Tool[];
  tool: Tool;
  /** Goes up on every pick or replay, to restart the sample call. */
  run: number;
  pick: (name: string) => void;
  replay: () => void;
} | null>(null);

function useSelection() {
  const selection = useContext(Selection);
  if (!selection) {
    throw new Error("Tool islands must be inside <ToolSelectionProvider>");
  }
  return selection;
}

export function ToolSelectionProvider({
  tools,
  children,
}: {
  tools: Tool[];
  children: React.ReactNode;
}) {
  const [picked, setPicked] = useState(tools[0].name);
  const [run, setRun] = useState(0);
  const replay = () => setRun((value) => value + 1);

  return (
    <Selection.Provider
      value={{
        tools,
        tool: tools.find((tool) => tool.name === picked) ?? tools[0],
        run,
        pick: (name) => {
          setPicked(name);
          replay();
        },
        replay,
      }}
    >
      {children}
    </Selection.Provider>
  );
}

/**
 * Every paid tool with its price, and a mark on the ones the default caps
 * would stop to ask about or refuse. Picking one drives the other islands.
 */
export function ToolList() {
  const { tools, tool, pick } = useSelection();
  return (
    <ul className="pm-stagger border-t border-line">
      {tools.map((item) => {
        const on = item.name === tool.name;
        const outcome = capOutcome(item.priceUsdt);
        const mark = CAP_MARKS[outcome];
        return (
          <li key={item.name}>
            <button
              type="button"
              className="pm-row"
              aria-pressed={on}
              onClick={() => pick(item.name)}
            >
              <PriceRow
                className="text-sm"
                price={money(item.priceUsdt)}
                name={
                  <span className="inline-flex items-center gap-2 font-medium">
                    {on ? (
                      <span className="pm-live" aria-hidden="true" />
                    ) : null}
                    {item.name}
                  </span>
                }
              />
              <span className="text-sm leading-snug text-muted">
                {mark ? (
                  <span
                    className={`pm-badge mr-2 align-middle ${outcome === "refused" ? "pm-badge-warn" : ""}`}
                  >
                    {mark}
                  </span>
                ) : null}
                {item.description}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** The paid-call sequence for the picked tool, restarted on each pick. */
export function SampleCall({ pay }: { pay: string }) {
  const { tool, run, replay } = useSelection();
  return (
    <PaidCall
      key={run}
      header="replaying a sample call"
      tool={tool.name}
      price={tool.priceUsdt}
      pay={pay}
      action={
        <button type="button" className="pm-tchip" onClick={replay}>
          replay
        </button>
      }
    />
  );
}

const capNote = {
  auto: `Under the ${usd(CAPS.confirmAbove)} approval threshold, so calls run without a prompt.`,
  confirm: `At ${usd(CAPS.confirmAbove)} or more per call, the client asks you to approve each payment.`,
  refused: `Above the default ${usd(CAPS.perCall)} per-call cap: raise maxPerCallUsdt to use this tool.`,
};

/** What a number of calls to the picked tool costs, and how the caps treat it. */
export function SpendEstimate() {
  const { tool } = useSelection();
  const [calls, setCalls] = useState(1000);
  const outcome = capOutcome(tool.priceUsdt);

  return (
    <div className="pm-card flex flex-col gap-3.5 p-5.5">
      <h2 className="pm-h3 text-xl">Estimate your spend</h2>
      <div className="flex flex-col gap-1">
        <span className="break-words font-mono text-sm font-medium">
          {tool.name}
        </span>
        <PriceRow name="per call" price={money(tool.priceUsdt)} muted />
      </div>
      <RangeTotal
        label="Calls"
        value={calls}
        min={100}
        max={10000}
        step={100}
        onChange={setCalls}
        totalLabel="Total"
        total={usd(tool.priceUsdt * calls)}
        popKey={tool.name}
      />
      <ul className="flex flex-col gap-2 text-13 leading-normal text-muted">
        <li>{capNote[outcome]}</li>
        {outcome === "refused" ? null : (
          <li>
            The default {usd(CAPS.daily)} daily cap covers{" "}
            {callsPerDailyCap(tool.priceUsdt).toLocaleString("en-US")} calls of
            this tool.
          </li>
        )}
      </ul>
    </div>
  );
}
