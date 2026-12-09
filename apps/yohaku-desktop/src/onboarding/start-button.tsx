import { Button } from "@r_masseater/masseater-utils/ui/button";
import { useCallback } from "react";
import type { ReactNode } from "react";

import { ONBOARDING_STEP } from "#/api/index.ts";
import { useCompleteStep } from "#/onboarding-state/index.ts";

/** @hime5 yohaku-desktop.start-button.label */
const LABEL = "書き始める";

export const StartButton = (): ReactNode => {
  const complete = useCompleteStep();
  const onClick = useCallback(() => {
    complete(ONBOARDING_STEP.setup);
  }, [complete]);
  return (
    <div className="flex justify-end">
      <Button onClick={onClick}>{LABEL}</Button>
    </div>
  );
};
