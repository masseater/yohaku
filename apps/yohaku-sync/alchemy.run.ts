import { providers, state } from "@alchemy.run/cloudflare";
import { withWorkersTracing } from "@r_masseater/workers-otel/workers-tracing/alchemy";
import { Stack } from "alchemy";
import { Effect } from "effect";
import { SYNC_HOST } from "yohaku-protocol/sync";

import { APP_NAME, PREFIX, requireAppPrefix } from "./src/config/index.ts";
import { ownerAccess } from "./src/stack/index.ts";
import Sync, { Documents } from "./src/sync.worker.ts";

/** @hime5 yohaku-sync.alchemy-run.trace-destination */
const TRACE_DESTINATION = "masseater-dev-traces";

export default Stack(
  APP_NAME,
  {
    providers: withWorkersTracing({ destinations: [TRACE_DESTINATION] })(providers()),
    state: state(),
  },
  Effect.gen(function* stack() {
    yield* ownerAccess({ id: "SyncAccess", name: `${PREFIX}access`, host: SYNC_HOST });
    yield* Documents;
    const { url } = yield* Sync;
    yield* requireAppPrefix;
    return { url };
  }),
);
