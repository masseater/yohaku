import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { tailRuntimeEnv } from "@r_masseater/workers-otel/vitest-otlp/workers";
import {
  Array as Arr,
  Effect,
  FileSystem,
  ManagedRuntime,
  Path,
  String as Str,
  pipe,
} from "effect";
import { Miniflare } from "miniflare";
import { afterAll } from "vite-plus/test";

type Database = Awaited<ReturnType<Miniflare["getD1Database"]>>;

/** @hime5 yohaku-sync.d1-test-support.binding */
const BINDING = "DB";
/** @hime5 yohaku-sync.d1-test-support.breakpoint */
const BREAKPOINT = "--> statement-breakpoint";
/** @hime5 yohaku-sync.d1-test-support.empty-worker */
const EMPTY_WORKER = "export default { fetch: () => new Response(null) };";
/** @hime5 yohaku-sync.d1-test-support.migrations */
const MIGRATIONS = new URL("../migrations/", import.meta.url);

const statementsIn = (sql: string): readonly string[] =>
  pipe(sql, Str.split(BREAKPOINT), Arr.map(Str.trim), Arr.filter(Str.isNonEmpty));

/** @hime5 yohaku-sync.d1-test-support.migration-statements */
const migrationStatements = Effect.gen(function* migrationStatements() {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const folder = yield* path.fromFileUrl(MIGRATIONS);
  const names = yield* fileSystem.readDirectory(folder);
  const files = yield* Effect.forEach(
    Arr.sort(names, Str.Order),
    (name) => fileSystem.readFileString(path.join(folder, name, "migration.sql")),
    { concurrency: 1 },
  );
  return pipe(files, Arr.flatMap(statementsIn));
}).pipe(Effect.orDie);

/** @hime5 yohaku-sync.d1-test-support.services */
const services = ManagedRuntime.make(nodeServices);

const runAll = (found: Database, statements: readonly string[]): Effect.Effect<void> =>
  Effect.forEach(statements, (sql) => Effect.promise(() => found.prepare(sql).run()), {
    concurrency: 1,
    discard: true,
  });

/** @hime5 yohaku-sync.d1-test-support.miniflare */
const miniflare = new Miniflare({
  modules: true,
  script: EMPTY_WORKER,
  d1Databases: [BINDING],
  unsafeRuntimeEnv: tailRuntimeEnv,
});

afterAll(() => miniflare.dispose());

/** @hime5 yohaku-sync.d1-test-support.database */
export const database = Effect.cached(
  Effect.promise(() => miniflare.getD1Database(BINDING)).pipe(
    Effect.tap((found) =>
      Effect.promise(() => services.runPromise(migrationStatements)).pipe(
        Effect.flatMap((sql) => runAll(found, sql)),
      ),
    ),
  ),
).pipe(Effect.runSync);

export const resetDatabase: Effect.Effect<void> = database.pipe(
  Effect.flatMap((found) => runAll(found, ["DELETE FROM documents"])),
);
