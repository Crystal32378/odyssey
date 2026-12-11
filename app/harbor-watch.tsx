"use client";

import { useState } from "react";
import { SHORE_BEARINGS } from "../lib/shore-bearings";

const clues = [
  { title: "The fleet", note: "The crews have been rowing against the wind. Inside the bay their ships lie steady, close enough to pass a line from deck to deck." },
  { title: "The opening", note: "The cliffs break the wind. Any ship inside will have to turn and pass the same narrow opening to leave." },
  { title: "The headland", note: "White water breaks against a low rock. You could face the open sea here, but someone would have to tend the line through the swell." },
] as const;

export function HarborWatch({ onDraft, hasAnswer }: { onDraft: (draft: string) => void; hasAnswer: boolean }) {
  const [clue, setClue] = useState<number | null>(null);
  return <details className="harbor-watch">
    <summary>Look over the harbor before you moor</summary>
    <div className="harbor-chart">
      <img src="/islands/harbor-approach.jpg" alt="A calm harbor between sheer cliffs, with the fleet in the bay and rock at the headland." width={1280} height={720} loading="lazy"/>
      {clues.map((mark, i) => <button key={mark.title} className={`harbor-pin harbor-pin-${i}`} type="button" aria-label={mark.title} aria-pressed={clue === i} onClick={() => setClue(i)}>{i + 1}</button>)}
    </div>
    <p className="clue-note" aria-live="polite">{clue === null ? "Three details are visible from the deck. What do you notice?" : <><strong>{clues[clue]?.title}.</strong> {clues[clue]?.note}</>}</p>
    <div className="bearing-actions">
      <button type="button" disabled={hasAnswer} onClick={() => onDraft(SHORE_BEARINGS.laestrygonians[0])}>Follow the fleet</button>
      <button type="button" disabled={hasAnswer} onClick={() => onDraft(SHORE_BEARINGS.laestrygonians[1])}>Moor outside</button>
    </div>

  </details>;
}

export function HarborAftermath() {
  return <details className="harbor-aftermath">
    <summary>Look back: Homer’s harbor · Book X</summary>
    <img src="/islands/laestrygonians.webp" alt="Giants hurl stones from the cliffs as a ship escapes the harbor." loading="lazy"/>
    <p>In the poem, Odysseus moors outside while the other ships enter. He cuts his line and escapes; those who sailed into the harbor are lost. The painting follows Homer’s telling, not a replay of your decision.</p>
    <a className="harbor-source" href="https://beta.perseus.tufts.edu/urn%3Acts%3AgreekLit%3Atlg0012.tlg002.butlernagy2020-eng2%3A10.87/" target="_blank" rel="noreferrer">Read the passage in Perseus</a>
  </details>;
}
