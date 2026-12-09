import { Workers, providers, state } from "@alchemy.run/cloudflare";
import type { InferEnv } from "@alchemy.run/cloudflare";
import { withWorkersTracing } from "@r_masseater/workers-otel/workers-tracing/alchemy";
import { Stack } from "alchemy";
import { Effect } from "effect";
import { SYNC_HOST } from "yohaku-protocol/sync";

import { APP_NAME, PREFIX, requireAppPrefix } from "./src/config/index.ts";
import { JAPAN_PLACEMENT, japanDatabase, ownerAccess } from "./src/stack/index.ts";

/** @hime5 yohaku-sync.alchemy-run.trace-destination */
const TRACE_DESTINATION = "masseater-dev-traces";

/** @hime5 yohaku-sync.alchemy-run.worker */
const worker = Effect.gen(function* worker() {
  const DB = yield* japanDatabase("Documents", "./migrations");
  return yield* Workers.Worker("Sync", {
    limits: { cpuMs: 200 },
    name: `${PREFIX}worker`,
    main: "./src/sync.ts",
    logpush: true,
    placement: JAPAN_PLACEMENT,
    domain: SYNC_HOST,
    workersDev: false,
    env: { DB },
  });
});

export type SyncEnv = InferEnv<typeof worker>;

export default Stack(
  APP_NAME,
  {
    providers: withWorkersTracing({ destinations: [TRACE_DESTINATION] })(providers()),
    state: state(),
  },
  Effect.gen(function* stack() {
    yield* ownerAccess({ id: "SyncAccess", name: `${PREFIX}access`, host: SYNC_HOST });
    const { url } = yield* worker;
    yield* requireAppPrefix;
    return { url };
  }),
);
