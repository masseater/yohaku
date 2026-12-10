import type { ReactNode } from "react";

/** @hime5 yohaku-desktop.install-progress.installing */
const INSTALLING = "更新中";

export const InstallProgress = ({ done }: Readonly<{ done: number }>): ReactNode => (
  <span className="text-muted-foreground px-2 tabular-nums">{`${INSTALLING} ${done.toString()}%`}</span>
);
