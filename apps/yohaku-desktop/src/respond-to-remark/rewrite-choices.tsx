import { Button } from "@r_masseater/masseater-utils/ui/button";
import type { ReactNode } from "react";

import type { RemarkActions } from "#/respond-to-remark/remark-actions.ts";

/** @hime5 yohaku-desktop.rewrite-choices.replace */
const REPLACE = "置き換える";
/** @hime5 yohaku-desktop.rewrite-choices.cancel */
const CANCEL = "やめる";

export const RewriteChoices = ({ actions }: Readonly<{ actions: RemarkActions }>): ReactNode => {
  const { done, replace, cancel } = actions;
  return (
    <div className="flex gap-1.5">
      <Button disabled={!done} size="sm" onClick={replace}>
        {REPLACE}
      </Button>
      <Button size="sm" variant="outline" onClick={cancel}>
        {CANCEL}
      </Button>
    </div>
  );
};
