import type { ReactNode } from "react";

import { ManuscriptsPage } from "#/app/manuscripts/index.ts";
import { WritePage } from "#/app/write/index.ts";
import { SourcesPage } from "#/features/sources/index.ts";
import { useScreen } from "#/shared/model/index.ts";

export const Pages = (): ReactNode => {
  const [{ page }] = useScreen();
  if (page === "manuscripts") {
    return <ManuscriptsPage />;
  }
  if (page === "sources") {
    return <SourcesPage />;
  }
  return <WritePage />;
};
