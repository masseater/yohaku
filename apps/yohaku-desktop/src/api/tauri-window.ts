import { Effect } from "effect";

import { commands } from "./generated/bindings.ts";

/** @hime5 yohaku-desktop.tauri-window.tauri-window */
export const tauriWindow = {
  ready: (): Effect.Effect<unknown> => Effect.promise(() => commands.windowReady()),
  finishClosing: (quit: boolean): Effect.Effect<unknown> =>
    Effect.promise(() => commands.finishClosing(quit)),
};
