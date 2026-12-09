import { Option } from "effect";
import type { Fact } from "yohaku-protocol";

/** @hime5 yohaku-desktop.fake-data-test-support.emotion */
export const EMOTION = "胸の奥がじんわりと温かくなった。";
/** @hime5 yohaku-desktop.fake-data-test-support.draft */
export const DRAFT = ["彩葉の声に、", "かぐやの顔のまま振り向いてしまった。"] as const;
/** @hime5 yohaku-desktop.fake-data-test-support.rewrite */
export const REWRITE = ["胸に手を当てて、", "鏡から目をそらした。"] as const;
/** @hime5 yohaku-desktop.fake-data-test-support.no-when */
const NO_WHEN = Option.getOrNull(Option.none<string>());
/** @hime5 yohaku-desktop.fake-data-test-support.ingested */
export const INGESTED: readonly (typeof Fact.Type)[] = [
  { kind: "character", subject: "ヤチヨ", body: "8000 年後のかぐや", when: NO_WHEN },
  { kind: "setting", subject: "ツクヨミ", body: "ヤチヨが管理する仮想空間", when: NO_WHEN },
];
