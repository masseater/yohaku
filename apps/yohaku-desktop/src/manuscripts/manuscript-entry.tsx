import type { ReactNode } from "react";
import type { Manuscript } from "yohaku-protocol";

import { HistoryButton, RevisionList, useHistoryShown } from "#/browse-revisions/index.ts";
import { ExportButton } from "#/export-manuscript/index.ts";
import { ManuscriptRow } from "#/manuscript/index.ts";

export const ManuscriptEntry = ({
  manuscript,
}: Readonly<{ manuscript: typeof Manuscript.Type }>): ReactNode => {
  const [history, toggleHistory] = useHistoryShown(manuscript.id);
  return (
    <li className="border-b">
      <ManuscriptRow manuscript={manuscript}>
        <HistoryButton open={history} toggle={toggleHistory} />
        <ExportButton id={manuscript.id} />
      </ManuscriptRow>
      {history && <RevisionList id={manuscript.id} />}
    </li>
  );
};
