import type { ReactNode } from "react";

import type { RemarkActions } from "#/respond-to-remark/remark-actions.ts";

import { RewriteChoices } from "./rewrite-choices.tsx";
import { UnresolvedChoices } from "./unresolved-choices.tsx";

export const RemarkChoices = ({ actions }: Readonly<{ actions: RemarkActions }>): ReactNode => {
  if (actions.rewriting) {
    return <RewriteChoices actions={actions} />;
  }
  return <UnresolvedChoices actions={actions} />;
};
