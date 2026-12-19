import { D1, Telemetry, Worker } from "@alchemy.run/cloudflare";
import { Effect, Layer, Logger } from "effect";
import { HttpServerRequest, toWeb } from "effect/http/HttpServerRequest";
import { fromWeb } from "effect/http/HttpServerResponse";
import { SYNC_HOST } from "yohaku-protocol/sync";

import { PREFIX } from "#/config/index.ts";
import { DocumentsDb, documentsDbOf } from "#/document/index.ts";
import { JAPAN_PLACEMENT, japanDatabase } from "#/stack/index.ts";

import { routed } from "./routes.ts";

/** @hime5 yohaku-sync.sync-worker.documents */
export const Documents = japanDatabase("Documents", "./migrations");

/** @hime5 yohaku-sync.sync-worker.web-request */
const webRequest = HttpServerRequest.pipe(Effect.flatMap((request) => toWeb(request)));

/** @hime5 yohaku-sync.sync-worker.bindings */
const bindings = Layer.mergeAll(
  Telemetry(),
  D1.QueryDatabaseBinding,
  Logger.layer([Logger.withLeveledConsole(Logger.formatStructured)]),
);

export default class Sync extends Worker<Sync>()(
  "Sync",
  {
    main: import.meta.url,
    limits: { cpuMs: 200 },
    name: `${PREFIX}worker`,
    logpush: true,
    placement: JAPAN_PLACEMENT,
    domain: SYNC_HOST,
    workersDev: false,
  },
  Effect.gen(function* sync() {
    const db = yield* D1.QueryDatabase(Documents);
    return {
      fetch: Effect.all([webRequest, db.raw], { concurrency: 1 }).pipe(
        Effect.flatMap(([request, raw]) =>
          routed(request).pipe(Effect.provideService(DocumentsDb, documentsDbOf(raw))),
        ),
        Effect.map((response) => fromWeb(response)),
        Effect.orDie,
      ),
    };
  }).pipe(Effect.provide(bindings)),
) {}
