import { Workers, providers, state } from "@alchemy.run/cloudflare";
import type { InferEnv } from "@alchemy.run/cloudflare";
import { withWorkersTracing } from "@r_masseater/workers-otel/workers-tracing/alchemy";
import { Stack } from "alchemy";
import { Effect } from "effect";
import { SYNC_HOST } from "yohaku-protocol/sync";

import { APP_NAME, PREFIX, requireAppPrefix } from "./src/shared/config/index.ts";
import { JAPAN_PLACEMENT, japanDatabase, ownerAccess } from "./src/shared/stack/index.ts";

const TRACE_DESTINATION = "masseater-dev-traces";

const worker = Effect.gen(function* worker() {
  const DB = yield* japanDatabase("Documents", "./migrations");
  return yield* Workers.Worker("Sync", {
    limits: { cpuMs: 200 },
    name: `${PREFIX}worker`,
    main: "./src/app/sync.ts",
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
