import { Button } from "@r_masseater/masseater-utils/ui/button";
import { Effect } from "effect";
import { ExternalLink } from "lucide-react";
import { useCallback } from "react";
import type { ReactNode } from "react";

import { useYohaku } from "#/api/index.ts";

/** @hime5 yohaku-desktop.install-button.guide */
const GUIDE = "https://code.claude.com/docs/ja/quickstart";
/** @hime5 yohaku-desktop.ui.install-button.label */
const LABEL = "Claude Code を入れる";

export const InstallButton = (): ReactNode => {
  const yohaku = useYohaku();
  const onClick = useCallback(() => {
    Effect.runFork(yohaku.openExternal(GUIDE));
  }, [yohaku]);
  return (
    <Button size="sm" onClick={onClick}>
      <ExternalLink aria-hidden="true" />
      {LABEL}
    </Button>
  );
};
