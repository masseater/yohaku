import { Option } from "effect";

import { ONBOARDING_STEP } from "#/api/index.ts";
import { useHint } from "#/onboarding-state/index.ts";

const findRevert = (): Option.Option<Element> =>
  Option.fromNullishOr(document.querySelector("[data-revert]"));

export const useSourceHint = (): void => {
  useHint({
    step: ONBOARDING_STEP.sourceHint,
    find: findRevert,
    title: "戻す",
    description: "この資料から入った設定をまとめて消す",
  });
};
