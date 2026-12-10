import { Button } from "@r_masseater/masseater-utils/ui/button";
import { Effect } from "effect";
import { Copy } from "lucide-react";
import { useCallback } from "react";
import type { ReactNode } from "react";

import type { Mcp } from "#/api/index.ts";

/** @hime5 yohaku-desktop.copy-command-button.label */
const LABEL = "コマンドをコピー";

const commandFor = ({ url, token }: Mcp): string =>
  `claude mcp add --transport http yohaku ${url} --header "Authorization: Bearer ${token}"`;

export const CopyCommandButton = ({ mcp }: Readonly<{ mcp: Mcp }>): ReactNode => {
  const onClick = useCallback(() => {
    Effect.runFork(Effect.promise(() => navigator.clipboard.writeText(commandFor(mcp))));
  }, [mcp]);
  return (
    <Button size="sm" variant="outline" onClick={onClick}>
      <Copy aria-hidden="true" />
      {LABEL}
    </Button>
  );
};
