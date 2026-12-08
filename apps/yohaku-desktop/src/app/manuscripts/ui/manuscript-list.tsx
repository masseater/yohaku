import { Array, pipe } from "effect";
import type { ReactNode } from "react";

import { useManuscripts } from "#/shared/manuscript/index.ts";

import { ManuscriptEntry } from "./manuscript-entry.tsx";

const LABEL = "原稿";

export const ManuscriptList = (): ReactNode => (
  <ul aria-label={LABEL} role="list">
    {pipe(
      useManuscripts(),
      Array.map((manuscript) => <ManuscriptEntry key={manuscript.id} manuscript={manuscript} />),
    )}
  </ul>
);
