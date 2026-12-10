import { useAtom } from "@effect/atom-react";
import { Option } from "effect";
import { Atom } from "effect/reactivity";

/** @hime5 yohaku-desktop.screen.page */
export const PAGE = {
  write: "write",
  manuscripts: "manuscripts",
  sources: "sources",
} as const;

export type Page = (typeof PAGE)[keyof typeof PAGE];

/** @hime5 yohaku-desktop.screen.screen */
export interface Screen {
  readonly page: Page;
  readonly manuscript: string | null;
  readonly opening: string | null;
  readonly session: number;
}

/** @hime5 yohaku-desktop.screen.new-manuscript */
export const NEW_MANUSCRIPT = Option.getOrNull(Option.none<string>());
/** @hime5 yohaku-desktop.screen.first-session */
const FIRST_SESSION = 0;
/** @hime5 yohaku-desktop.screen.next-session */
const NEXT_SESSION = 1;

const BLANK_PAGE: Screen = {
  page: PAGE.write,
  manuscript: NEW_MANUSCRIPT,
  opening: NEW_MANUSCRIPT,
  session: FIRST_SESSION,
};

/**
 * @hime5 yohaku-desktop.screen.screen-atom
 * @internal
 */
export const screenAtom = Atom.make<Screen>(BLANK_PAGE);

export const useScreen = (): readonly [Screen, (next: Screen) => void] => useAtom(screenAtom);

export const opened =
  (manuscript: string | null) =>
  (screen: Screen): Screen => ({
    page: PAGE.write,
    manuscript,
    opening: manuscript,
    session: screen.session + NEXT_SESSION,
  });
