import { Array, pipe } from "effect";
import type { ReactNode } from "react";

import { useSources } from "#/source/index.ts";

import { SourceFacts } from "./source-facts.tsx";

/** @hime5 yohaku-desktop.ingested-list.label */
const LABEL = "入れた設定";

export const IngestedList = (): ReactNode => {
  const sources = pipe(
    useSources(),
    Array.filter(({ origin }) => origin !== "manuscript"),
  );
  if (!Array.isReadonlyArrayNonEmpty(sources)) {
    return false;
  }
  return (
    <ul aria-label={LABEL} className="flex flex-col gap-3" role="list">
      {pipe(
        sources,
        Array.map((source) => <SourceFacts key={source.id} source={source} />),
      )}
    </ul>
  );
};
