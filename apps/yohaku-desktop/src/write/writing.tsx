import type { ReactNode } from "react";

import { useDrafts } from "#/edit-draft/index.ts";
import { TitleField } from "#/rename-manuscript/index.ts";
import { AppHeader } from "#/ui/index.ts";
import { useAutosave } from "#/write/autosave.ts";
import { useIdeaHint } from "#/write/idea-hint.ts";

import { WritingColumns } from "./writing-columns.tsx";

export const Writing = (): ReactNode => {
  useAutosave();
  useDrafts();
  useIdeaHint();
  return (
    <div className="flex h-screen flex-col">
      <AppHeader>
        <TitleField />
      </AppHeader>
      <main className="grow overflow-y-auto py-14">
        <WritingColumns />
      </main>
    </div>
  );
};
