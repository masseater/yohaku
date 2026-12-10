import { Button } from "@r_masseater/masseater-utils/ui/button";
import { RotateCw } from "lucide-react";
import type { ReactNode } from "react";

/** @hime5 yohaku-desktop.recheck-button.recheck */
export type Recheck = Readonly<{ checking: boolean; recheck: () => void }>;

/** @hime5 yohaku-desktop.recheck-button.label */
const LABEL = "確かめる";

export const RecheckButton = ({ checking, recheck }: Recheck): ReactNode => (
  <Button disabled={checking} size="sm" variant="ghost" onClick={recheck}>
    <RotateCw aria-hidden="true" />
    {LABEL}
  </Button>
);
