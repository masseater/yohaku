import { Button } from "@r_masseater/masseater-utils/ui/button";
import { History } from "lucide-react";
import type { ReactNode } from "react";

/** @hime5 yohaku-desktop.history-button.label */
const LABEL = "履歴";

export const HistoryButton = ({
  open,
  toggle,
}: Readonly<{ open: boolean; toggle: () => void }>): ReactNode => (
  <Button
    aria-expanded={open}
    aria-label={LABEL}
    size="icon-sm"
    title={LABEL}
    variant="ghost"
    onClick={toggle}
  >
    <History aria-hidden="true" />
  </Button>
);
