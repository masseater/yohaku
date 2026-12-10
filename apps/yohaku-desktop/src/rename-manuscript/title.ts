import { useAtom, useAtomValue } from "@effect/atom-react";
import { useMutation } from "@tanstack/react-query";
import { Effect, Option } from "effect";
import { useCallback } from "react";
import type { Title } from "yohaku-protocol";

import { useYohaku } from "#/api/index.ts";
import { manuscriptIdAtom, titleAtom } from "#/manuscript/index.ts";

/** @hime5 yohaku-desktop.title.title-field */
export interface TitleField {
  readonly title: typeof Title.Type | null;
  readonly rename: (text: string) => void;
}

export const useTitle = (): TitleField => {
  const yohaku = useYohaku();
  const id = useAtomValue(manuscriptIdAtom);
  const [title, setTitle] = useAtom(titleAtom);
  const renamed = useCallback(
    (text: string): Promise<void> =>
      Effect.runPromise(
        yohaku.setTitle({ id: Option.getOrThrow(id), text }).pipe(
          Effect.flatMap((manuscript) =>
            Effect.sync(() => {
              setTitle(manuscript.title);
            }),
          ),
        ),
      ),
    [id, setTitle, yohaku],
  );
  const { mutate } = useMutation({ mutationFn: renamed });
  return {
    title,
    rename: (text): void => {
      if (Option.isSome(id)) {
        mutate(text);
      }
    },
  };
};
