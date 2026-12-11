"use client";

import { useRef } from "react";
import { ISLANDS, type JourneyMemory } from "../lib/journey";

export function VoyageLog({ memory }: { memory: JourneyMemory }) {
  const log = useRef<HTMLDialogElement>(null);
  return <>
    <button className="log-open" type="button" onClick={() => log.current?.showModal()}>Ship’s log</button>
    <dialog ref={log} className="ship-log" aria-labelledby="ship-log-title">
      <header><div><p className="eyebrow">THE FOURTEEN SHORES</p><h2 id="ship-log-title">Ship’s log</h2></div>
        <button type="button" autoFocus onClick={() => log.current?.close()}>Close</button>
      </header>
      <p className="log-goal">Returning to <strong>{memory.homeGoal}</strong></p>
      <ol>{ISLANDS.map((island, i) => {
        const past = memory.timeline[i];
        const here = i === memory.currentIsland;
        return <li key={island.id} data-state={here ? "here" : past ? "visited" : "ahead"} aria-current={here ? "step" : undefined}>
          <span>{String(i + 1).padStart(2, "0")}</span>
          <div><strong>{island.name}</strong> {here && <small>{memory.ending ? "Journey’s end" : "You are here"}</small>}
            {past && <p>{past.quote}</p>}</div>
        </li>;
      })}</ol>
    </dialog>
  </>;
}
