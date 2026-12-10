import { Option } from "effect";
import type { ReactNode } from "react";

import { ONBOARDING_STEP } from "#/api/index.ts";
import { UpdateNotice } from "#/install-update/index.ts";
import { useStepPending, useOnboardingDone } from "#/onboarding-state/index.ts";
import { OnboardingPage } from "#/onboarding/index.ts";

import { Pages } from "./pages.tsx";
import { useResumed } from "./resume.ts";
import { useShownOnceReady } from "./window.ts";

export const Screens = (): ReactNode => {
  const loaded = Option.isSome(useOnboardingDone());
  const setup = useStepPending(ONBOARDING_STEP.setup);
  const resumed = useResumed();
  const ready = loaded && (setup || resumed);
  useShownOnceReady(ready);
  if (!ready) {
    return false;
  }
  if (setup) {
    return <OnboardingPage />;
  }
  return (
    <>
      <Pages />
      <UpdateNotice />
    </>
  );
};
