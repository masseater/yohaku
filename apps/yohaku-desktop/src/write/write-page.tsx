import type { ReactNode } from "react";

import { useScreen } from "#/model/index.ts";
import { useSession } from "#/write/session.ts";

import { Writing } from "./writing.tsx";

export const WritePage = (): ReactNode => {
  const [{ session }] = useScreen();
  if (!useSession()) {
    return false;
  }
  return <Writing key={session} />;
};
