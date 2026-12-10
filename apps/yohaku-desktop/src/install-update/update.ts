import { useAtom } from "@effect/atom-react";
import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";
import { Effect, Option, Stream } from "effect";
import { Atom } from "effect/reactivity";
import { useCallback } from "react";

import { useYohaku } from "#/api/index.ts";
import type { Release } from "#/api/index.ts";
import { flushAll } from "#/model/index.ts";

/** @hime5 yohaku-desktop.update.update-key */
const UPDATE_KEY = ["update"] as const;
/** @hime5 yohaku-desktop.update.recheck-interval */
const RECHECK_INTERVAL = 21_600_000;
/** @hime5 yohaku-desktop.update.started */
const STARTED = 0;

/** @hime5 yohaku-desktop.update.progress-atom */
const progressAtom = Atom.make(Option.none<number>());

export const useRelease = (): Option.Option<Release> => {
  const yohaku = useYohaku();
  const { data } = useQuery(
    queryOptions({
      queryKey: UPDATE_KEY,
      queryFn: () => Effect.runPromise(yohaku.checkUpdate()),
      refetchInterval: RECHECK_INTERVAL,
    }),
  );
  return Option.flatten(Option.fromNullishOr(data));
};

/** @hime5 yohaku-desktop.update.installing */
export type Installing = Readonly<{
  install: () => void;
  progress: Option.Option<number>;
  failed: boolean;
}>;

export const useInstall = (): Installing => {
  const yohaku = useYohaku();
  const [progress, setProgress] = useAtom(progressAtom);
  const installing = useCallback(() => {
    setProgress(Option.some(STARTED));
    const report = (done: number): Effect.Effect<void> =>
      Effect.sync(() => {
        setProgress(Option.some(done));
      });
    const download = Stream.runForEach(yohaku.installUpdate(), report);
    return Effect.runPromise(flushAll.pipe(Effect.andThen(download)));
  }, [setProgress, yohaku]);
  const stopped = useCallback(() => {
    setProgress(Option.none());
  }, [setProgress]);
  const { mutate, isError } = useMutation({ mutationFn: installing, onError: stopped });
  const install = useCallback(() => {
    mutate();
  }, [mutate]);
  return { install, progress, failed: isError };
};
