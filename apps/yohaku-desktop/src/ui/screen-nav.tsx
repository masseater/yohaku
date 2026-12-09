import { Array, pipe } from "effect";
import type { ReactNode } from "react";

import { PAGE } from "#/model/index.ts";
import type { Page } from "#/model/index.ts";

import { NavButton } from "./nav-button.tsx";

/** @hime5 yohaku-desktop.screen-nav.destination */
interface Destination {
  readonly label: string;
  readonly page: Page;
}

/** @hime5 yohaku-desktop.screen-nav.label */
const LABEL = "画面";

const DESTINATIONS: readonly Destination[] = [
  { label: "本文", page: PAGE.write },
  { label: "原稿", page: PAGE.manuscripts },
  { label: "資料", page: PAGE.sources },
];

export const ScreenNav = (): ReactNode => (
  <nav aria-label={LABEL} className="flex gap-1">
    {pipe(
      DESTINATIONS,
      Array.map(({ label, page }) => <NavButton key={page} label={label} page={page} />),
    )}
  </nav>
);
