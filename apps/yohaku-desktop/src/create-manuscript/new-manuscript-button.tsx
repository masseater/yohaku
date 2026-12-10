import { Button } from "@r_masseater/masseater-utils/ui/button";
import { PenLine } from "lucide-react";
import { useCallback } from "react";
import type { ReactNode } from "react";

import { NEW_MANUSCRIPT, opened, useScreen } from "#/model/index.ts";

/** @hime5 yohaku-desktop.new-manuscript-button.label */
const LABEL = "新しく書く";

export const NewManuscriptButton = (): ReactNode => {
  const [screen, setScreen] = useScreen();
  const onClick = useCallback(() => {
    setScreen(opened(NEW_MANUSCRIPT)(screen));
  }, [screen, setScreen]);
  return (
    <Button className="self-start" onClick={onClick}>
      <PenLine aria-hidden="true" />
      {LABEL}
    </Button>
  );
};
