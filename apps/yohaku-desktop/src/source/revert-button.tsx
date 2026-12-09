import { Button } from "@r_masseater/masseater-utils/ui/button";
import { useCallback } from "react";
import type { ReactNode } from "react";
import type { Source } from "yohaku-protocol";

import { useRevert } from "#/source/sources.ts";

/** @hime5 yohaku-desktop.revert-button.label */
const LABEL = "戻す";

export const RevertButton = ({ source }: Readonly<{ source: typeof Source.Type }>): ReactNode => {
  const revert = useRevert();
  const onClick = useCallback(() => {
    revert(source.id);
  }, [revert, source.id]);
  if (source.origin === "manuscript") {
    return false;
  }
  return (
    <Button data-revert={source.id} size="sm" variant="outline" onClick={onClick}>
      {LABEL}
    </Button>
  );
};
