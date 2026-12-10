import type { ReactNode } from "react";

import { ManuscriptsPage } from "#/manuscripts/index.ts";
import { PAGE, useScreen } from "#/model/index.ts";
import { SourcesPage } from "#/sources/index.ts";
import { WritePage } from "#/write/index.ts";

export const Pages = (): ReactNode => {
  const [{ page }] = useScreen();
  if (page === PAGE.manuscripts) {
    return <ManuscriptsPage />;
  }
  if (page === PAGE.sources) {
    return <SourcesPage />;
  }
  return <WritePage />;
};
