import { useAtomValue } from "@effect/atom-react";
import { Atom } from "effect/reactivity";

import { tauriYohaku } from "./tauri-yohaku.ts";
import type { Yohaku } from "./yohaku.ts";

/**
 * @hime5 yohaku-desktop.yohaku-atom.yohaku-atom
 * @internal
 */
export const yohakuAtom = Atom.make<Yohaku>(tauriYohaku);

export const useYohaku = (): Yohaku => useAtomValue(yohakuAtom);
