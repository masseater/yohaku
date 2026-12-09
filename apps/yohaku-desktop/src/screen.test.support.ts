import { Effect } from "effect";
import { page } from "vite-plus/test/browser";

/** @hime5 yohaku-desktop.screen-test-support.body */
export const body = page.getByRole("textbox", { name: "本文" });

/** @hime5 yohaku-desktop.screen-test-support.main */
export const main = page.getByRole("main");

/** @hime5 yohaku-desktop.screen-test-support.settled */
export const settled = Effect.promise(() => document.fonts.ready);
