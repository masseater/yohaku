import { expect, test } from "vite-plus/test";

import { workerStarts } from "./worker-startup.test.support.ts";

/** @hime5 yohaku-sync.sync-startup-test.bundling */
const BUNDLING = { timeout: 120_000 };

test("yohaku の同期 Worker は alchemy が deploy するのと同じ束ね方で起動する", BUNDLING, () =>
  expect(workerStarts(new URL("./sync.worker.ts", import.meta.url))).resolves.toBeUndefined(),
);
