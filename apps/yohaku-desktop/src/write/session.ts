import { useAtom, useAtomSet } from "@effect/atom-react";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { Effect, HashSet, Option, pipe } from "effect";
import { Atom } from "effect/reactivity";
import { useEffect } from "react";
import type { Paragraph, Title } from "yohaku-protocol";

import { useYohaku } from "#/api/index.ts";
import type { Opened } from "#/api/index.ts";
import {
  NO_TITLE,
  draftRequestAtom,
  keptAtom,
  manuscriptIdAtom,
  openedParagraphsAtom,
  placedAtom,
  rewritingAtom,
  titleAtom,
} from "#/manuscript/index.ts";
import { useScreen } from "#/model/index.ts";

type Paragraphs = readonly (typeof Paragraph.Type)[];

/** @hime5 yohaku-desktop.session.opening */
interface Opening {
  readonly id: Option.Option<string>;
  readonly title: typeof Title.Type | null;
  readonly paragraphs: Paragraphs;
}

/** @hime5 yohaku-desktop.session.not-ready */
const NOT_READY = -1;
const NOTHING_WRITTEN: Paragraphs = [];
/** @hime5 yohaku-desktop.session.fresh */
const FRESH = 0;

/** @hime5 yohaku-desktop.session.ready-session-atom */
const readySessionAtom = Atom.make(NOT_READY);

const openingOf =
  (id: Option.Option<string>) =>
  ({ manuscript, paragraphs }: Opened): Opening => ({
    id,
    title: manuscript.title,
    paragraphs,
  });

const useOpening = (): Option.Option<Opening> => {
  const yohaku = useYohaku();
  const [{ opening }] = useScreen();
  const id = Option.fromNullishOr(opening);
  const { data } = useQuery(
    queryOptions({
      queryKey: ["manuscript", opening],
      queryFn: () => {
        const wanted = Option.getOrThrow(Option.fromNullishOr(opening));
        return Effect.runPromise(yohaku.openManuscript(wanted));
      },
      enabled: Option.isSome(id),
      staleTime: FRESH,
    }),
  );
  if (Option.isNone(id)) {
    return Option.some({ id, title: NO_TITLE, paragraphs: NOTHING_WRITTEN });
  }
  return pipe(Option.fromNullishOr(data), Option.map(openingOf(id)));
};

const useResetters = (): ((opening: Opening, session: number) => void) => {
  const setId = useAtomSet(manuscriptIdAtom);
  const setTitle = useAtomSet(titleAtom);
  const setKept = useAtomSet(keptAtom);
  const setRequest = useAtomSet(draftRequestAtom);
  const setPlaced = useAtomSet(placedAtom);
  const setRewriting = useAtomSet(rewritingAtom);
  const setReady = useAtomSet(readySessionAtom);
  const setOpened = useAtomSet(openedParagraphsAtom);
  return ({ id, title, paragraphs }, session) => {
    setOpened(paragraphs);
    setId(id);
    setTitle(title);
    setKept(HashSet.empty());
    setRequest(Option.none());
    setPlaced([]);
    setRewriting(Option.none());
    setReady(session);
  };
};

export const useSession = (): boolean => {
  const [{ session }] = useScreen();
  const opening = useOpening();
  const [ready] = useAtom(readySessionAtom);
  const reset = useResetters();
  const loaded = Option.getOrNull(opening);
  useEffect(() => {
    const pending = pipe(
      Option.fromNullishOr(loaded),
      Option.filter(() => ready !== session),
    );
    if (Option.isSome(pending)) {
      reset(pending.value, session);
    }
  }, [ready, session, loaded, reset]);
  return Option.isSome(opening) && ready === session;
};
