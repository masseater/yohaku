import { Button } from "@r_masseater/masseater-utils/ui/button";
import type { ReactNode } from "react";

import type { RemarkActions } from "#/respond-to-remark/remark-actions.ts";

/** @hime5 yohaku-desktop.unresolved-choices.rewrite */
const REWRITE = "書き直させる";
/** @hime5 yohaku-desktop.unresolved-choices.keep */
const KEEP = "残す";

export const UnresolvedChoices = ({ actions }: Readonly<{ actions: RemarkActions }>): ReactNode => {
  const { rewrite, keep } = actions;
  return (
    <div className="flex gap-1.5">
      <Button size="sm" variant="outline" onClick={rewrite}>
        {REWRITE}
      </Button>
      <Button size="sm" variant="outline" onClick={keep}>
        {KEEP}
      </Button>
    </div>
  );
};
