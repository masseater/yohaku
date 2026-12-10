import { Button } from "@r_masseater/masseater-utils/ui/button";
import { RotateCw } from "lucide-react";
import type { ReactNode } from "react";

/** @hime5 yohaku-desktop.install-button.label */
const LABEL = "更新して再起動";
/** @hime5 yohaku-desktop.install-button.retry */
const RETRY = "更新をやり直す";

const labelOf = (failed: boolean): string => {
  if (failed) {
    return RETRY;
  }
  return LABEL;
};

export const InstallButton = ({
  failed,
  install,
}: Readonly<{ failed: boolean; install: () => void }>): ReactNode => (
  <Button size="sm" onClick={install}>
    <RotateCw aria-hidden="true" />
    {labelOf(failed)}
  </Button>
);
