import { Button } from "@r_masseater/masseater-utils/ui/button";
import { Cloud } from "lucide-react";
import type { ReactNode } from "react";

import { useSyncSignIn } from "#/sync-manuscripts/sync.ts";

/** @hime5 yohaku-desktop.connect-sync-button.label */
const LABEL = "同期を始める";

export const ConnectSyncButton = (): ReactNode => {
  const { connect, pending } = useSyncSignIn();
  return (
    <Button variant="ghost" size="sm" disabled={pending} onClick={connect}>
      <Cloud aria-hidden="true" />
      {LABEL}
    </Button>
  );
};
