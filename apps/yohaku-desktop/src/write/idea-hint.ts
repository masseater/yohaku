import { Option } from "effect";

import { ONBOARDING_STEP } from "#/api/index.ts";
import { useHint } from "#/onboarding-state/index.ts";

const findIdea = (): Option.Option<Element> =>
  Option.fromNullishOr(document.querySelector('.yohaku-kinds [data-kind="idea"]'));

export const useIdeaHint = (): void => {
  useHint({
    step: ONBOARDING_STEP.ideaHint,
    find: findIdea,
    title: "ネタ",
    description: "作品の設定として資料に入り、下書きのときに読まれる",
  });
};
