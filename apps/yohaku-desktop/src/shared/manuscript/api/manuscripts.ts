import { queryOptions, useQuery } from "@tanstack/react-query";
import { Effect, Option, pipe } from "effect";
import type { Manuscript } from "yohaku-protocol";

import { useYohaku } from "#/shared/api/index.ts";

export type Manuscripts = readonly (typeof Manuscript.Type)[];

const NONE_YET: Manuscripts = [];

export const useManuscripts = (): Manuscripts => {
  const yohaku = useYohaku();
  const { data } = useQuery(
    queryOptions({
      queryKey: ["manuscripts"],
      queryFn: () => Effect.runPromise(yohaku.listManuscripts()),
    }),
  );
  return pipe(
    Option.fromNullishOr(data),
    Option.getOrElse(() => NONE_YET),
  );
};
