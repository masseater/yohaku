import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { describe, expect, it } from "@effect/vitest";
import { tailRuntimeEnv } from "@r_masseater/workers-otel/vitest-otlp/workers";
import {
  Array,
  Effect,
  FileSystem,
  ManagedRuntime,
  Option,
  Path,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { Miniflare } from "miniflare";
import { afterAll, beforeEach } from "vite-plus/test";
import { Changes, Pushed, SYNC_ORIGIN } from "yohaku-protocol/sync";
import type { SyncDocument } from "yohaku-protocol/sync";

import { DocumentsDb, documentsDbOf } from "#/document/index.ts";

import { routed } from "./routes.ts";

type Database = Awaited<ReturnType<Miniflare["getD1Database"]>>;

/** @hime5 yohaku-sync.routes-test.binding */
const BINDING = "DB";
/** @hime5 yohaku-sync.routes-test.breakpoint */
const BREAKPOINT = "--> statement-breakpoint";
/** @hime5 yohaku-sync.routes-test.empty-worker */
const EMPTY_WORKER = "export default { fetch: () => new Response(null) };";
/** @hime5 yohaku-sync.routes-test.migrations */
const MIGRATIONS = new URL("../migrations/", import.meta.url);

const statementsIn = (sql: string): readonly string[] =>
  pipe(sql, Str.split(BREAKPOINT), Array.map(Str.trim), Array.filter(Str.isNonEmpty));

/** @hime5 yohaku-sync.routes-test.migration-statements */
const migrationStatements = Effect.gen(function* migrationStatements() {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const folder = yield* path.fromFileUrl(MIGRATIONS);
  const names = yield* fileSystem.readDirectory(folder);
  const files = yield* Effect.forEach(
    Array.sort(names, Str.Order),
    (name) => fileSystem.readFileString(path.join(folder, name, "migration.sql")),
    { concurrency: 1 },
  );
  return pipe(files, Array.flatMap(statementsIn));
}).pipe(Effect.orDie);

/** @hime5 yohaku-sync.routes-test.services */
const services = ManagedRuntime.make(nodeServices);

const runAll = (found: Database, statements: readonly string[]): Effect.Effect<void> =>
  Effect.forEach(statements, (sql) => Effect.promise(() => found.prepare(sql).run()), {
    concurrency: 1,
    discard: true,
  });

/** @hime5 yohaku-sync.routes-test.miniflare */
const miniflare = new Miniflare({
  modules: true,
  script: EMPTY_WORKER,
  d1Databases: [BINDING],
  unsafeRuntimeEnv: tailRuntimeEnv,
});

afterAll(() => miniflare.dispose());

/** @hime5 yohaku-sync.routes-test.database */
const database = Effect.cached(
  Effect.promise(() => miniflare.getD1Database(BINDING)).pipe(
    Effect.tap((found) =>
      Effect.promise(() => services.runPromise(migrationStatements)).pipe(
        Effect.flatMap((sql) => runAll(found, sql)),
      ),
    ),
  ),
).pipe(Effect.runSync);

const resetDatabase: Effect.Effect<void> = database.pipe(
  Effect.flatMap((found) => runAll(found, ["DELETE FROM documents"])),
);

/** @hime5 yohaku-sync.routes-test.ok */
const OK = 200;
/** @hime5 yohaku-sync.routes-test.bad-request */
const BAD_REQUEST = 400;
/** @hime5 yohaku-sync.routes-test.forbidden */
const FORBIDDEN = 403;
/** @hime5 yohaku-sync.routes-test.unsupported-media-type */
const UNSUPPORTED_MEDIA_TYPE = 415;
/** @hime5 yohaku-sync.routes-test.no-documents */
const NO_DOCUMENTS = '{"documents":[]}';
/** @hime5 yohaku-sync.routes-test.early */
const EARLY = 100;
/** @hime5 yohaku-sync.routes-test.late */
const LATE = 200;
/** @hime5 yohaku-sync.routes-test.start */
const START = 0;

const encodePushed = Schema.encodeEffect(Schema.fromJsonString(Pushed));
const decodeChanges = Schema.decodeUnknownEffect(Schema.fromJsonString(Changes));

const manuscript = (body: string, updatedAt: number): typeof SyncDocument.Type => ({
  kind: "manuscript",
  id: "m1",
  updatedAt,
  deleted: false,
  body,
});

/** @hime5 yohaku-sync.routes-test.drizzled */
const drizzled = database.pipe(Effect.map(documentsDbOf));

const withDatabase = <Success, Failure>(
  effect: Effect.Effect<Success, Failure, DocumentsDb>,
): Effect.Effect<Success, Failure> =>
  effect.pipe(Effect.provideServiceEffect(DocumentsDb, drizzled));

const routedAt = (request: Request): Effect.Effect<Response> => withDatabase(routed(request));

/** @hime5 yohaku-sync.routes-test.json-body */
const JSON_BODY = { "content-type": "application/json" };

const putWith = (
  headers: Readonly<Record<string, string>>,
  body: string,
): Effect.Effect<Response> =>
  routedAt(new Request(`${SYNC_ORIGIN}/api/documents`, { method: "PUT", headers, body }));

const put = (body: string): Effect.Effect<Response> => putWith(JSON_BODY, body);

const push = (
  documents: readonly (typeof SyncDocument.Type)[],
): Effect.Effect<Response, Schema.SchemaError> =>
  encodePushed({ documents }).pipe(Effect.flatMap(put));

const changesAfter = (after: number): Effect.Effect<typeof Changes.Type, Schema.SchemaError> =>
  routedAt(new Request(`${SYNC_ORIGIN}/api/changes?after=${after.toString()}`)).pipe(
    Effect.flatMap((response) => Effect.promise(() => response.text())),
    Effect.flatMap(decodeChanges),
  );

beforeEach(() => Effect.runPromise(resetDatabase));

const fieldOf =
  (field: "id" | "body") =>
  ({ documents }: typeof Changes.Type): readonly string[] =>
    pipe(
      documents,
      Array.map((document) => document[field]),
    );

const lastRevision = ({ documents }: typeof Changes.Type): number =>
  pipe(
    documents,
    Array.map(({ revision }) => revision),
    Array.last,
    Option.getOrElse(() => START),
  );

describe("sync", () => {
  it.effect("hands out pushed documents in the order they arrive", () =>
    Effect.gen(function* test() {
      const pushed = yield* push([
        manuscript("first", EARLY),
        { ...manuscript("memo", EARLY), kind: "source", id: "s1" },
      ]);

      expect(pushed.status).toBe(OK);

      const changes = yield* changesAfter(START);

      expect(fieldOf("id")(changes)).toStrictEqual(["m1", "s1"]);
      expect(changes.more).toBe(false);
    }),
  );

  it.effect("keeps the newer copy when an older one arrives later", () =>
    Effect.gen(function* test() {
      yield* push([manuscript("newer", LATE)]);
      yield* push([manuscript("older", EARLY)]);
      const changes = yield* changesAfter(START);

      expect(fieldOf("body")(changes)).toStrictEqual(["newer"]);
    }),
  );

  it.effect("hands a replaced document out again after the revision already seen", () =>
    Effect.gen(function* test() {
      yield* push([manuscript("first", EARLY)]);
      const seen = yield* changesAfter(START);
      yield* push([manuscript("second", LATE)]);
      const changes = yield* changesAfter(lastRevision(seen));

      expect(fieldOf("body")(changes)).toStrictEqual(["second"]);
    }),
  );
});

describe("pushes the sync worker refuses", () => {
  it.effect("refuses a push a page on another site makes the browser send", () =>
    Effect.gen(function* test() {
      const refused = yield* putWith(
        { ...JSON_BODY, origin: "https://evil.example" },
        NO_DOCUMENTS,
      );

      expect(refused.status).toBe(FORBIDDEN);
    }),
  );

  it.effect("takes a push that names its own origin", () =>
    Effect.gen(function* test() {
      const taken = yield* putWith({ ...JSON_BODY, origin: SYNC_ORIGIN }, NO_DOCUMENTS);

      expect(taken.status).toBe(OK);
    }),
  );

  it.effect("refuses a push whose body is not sent as JSON", () =>
    Effect.gen(function* test() {
      const refused = yield* putWith({ "content-type": "text/plain" }, NO_DOCUMENTS);

      expect(refused.status).toBe(UNSUPPORTED_MEDIA_TYPE);
    }),
  );

  it.effect("refuses a body that is not a list of documents", () =>
    Effect.gen(function* test() {
      const refused = yield* put('{"documents":[{"kind":"chapter"}]}');

      expect(refused.status).toBe(BAD_REQUEST);
    }),
  );
});
