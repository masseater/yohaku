import { fileURLToPath } from "node:url";

import {
  getCompatibility,
  getToolingCompatibility,
} from "@alchemy.run/cloudflare/Workers/Compatibility";
import {
  WorkerBundle,
  workerBundleOptions,
} from "@alchemy.run/cloudflare/Workers/Sources/Rolldown";
import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { tailRuntimeEnv } from "@r_masseater/workers-otel/vitest-otlp/workers";
import { Array as Arr, Effect, Option, Schema, String as Str, pipe } from "effect";
import type { Scope } from "effect";
import { Miniflare, ModuleRuleTypeSchema } from "miniflare";
import type { ModuleRuleType } from "miniflare";
import { expect, test } from "vite-plus/test";

const taggedError = Schema.TaggedError;

class WorkerStartFailed extends taggedError<WorkerStartFailed, { readonly brand: unique symbol }>()(
  "WorkerStartFailed",
  { message: Schema.String },
  { identifier: "WorkerStartFailed" },
) {}

/** @hime5 yohaku-sync.sync-startup-test.startup-stack */
const STARTUP_STACK = { name: "startup", stage: "test" };

/** @hime5 yohaku-sync.sync-startup-test.startup-id */
const STARTUP_ID = "startup";

type ModuleType = Extract<ModuleRuleType, string>;

/** @hime5 yohaku-sync.sync-startup-test.wasm */
const WASM = ".wasm";

/** @hime5 yohaku-sync.sync-startup-test.compiled-wasm */
const COMPILED_WASM: ModuleType = "CompiledWasm";

/** @hime5 yohaku-sync.sync-startup-test.es-module */
const ES_MODULE: ModuleType = "ESModule";

/** @hime5 yohaku-sync.sync-startup-test.bundle-file */
type BundleFile = Readonly<{ path: string; content: string | Uint8Array; type?: string }>;

/** @hime5 yohaku-sync.sync-startup-test.worker-module */
type WorkerModule = Readonly<{
  type: ModuleType;
  path: string;
  contents: string | Uint8Array;
}>;

/** @hime5 yohaku-sync.sync-startup-test.compatibility */
type Compatibility = Readonly<{ date: string; flags: readonly string[] }>;

const parseModuleType = (value: string): Option.Option<ModuleType> => {
  const parsed = ModuleRuleTypeSchema.safeParse(value);
  if (parsed.success && typeof parsed.data === "string") {
    return Option.some(parsed.data);
  }
  return Option.none();
};

const moduleOf = (file: BundleFile): WorkerModule => ({
  type: pipe(
    Option.fromNullishOr(file.type),
    Option.flatMap(parseModuleType),
    Option.orElse(() =>
      Option.liftPredicate(COMPILED_WASM, () => pipe(file.path, Str.endsWith(WASM))),
    ),
    Option.getOrElse(() => ES_MODULE),
  ),
  path: file.path,
  contents: file.content,
});

const failed = (main: URL, cause: unknown): WorkerStartFailed =>
  WorkerStartFailed.make({
    message: `${fileURLToPath(main.href)} does not start when bundled the way alchemy deploys it:\n${String(cause)}`,
  });

const bundled = Effect.fn("workerStarts.bundle")(function* bundle(main: URL) {
  const props = { main: fileURLToPath(main.href), isExternal: false };
  const deployed = getCompatibility(props);
  const bundler = yield* WorkerBundle;
  const output = yield* bundler.build(
    workerBundleOptions({
      id: STARTUP_ID,
      props,
      compatibility: getToolingCompatibility(deployed, props.main),
      stack: STARTUP_STACK,
    }),
  );
  return { modules: pipe(output.files, Arr.map(moduleOf)), compatibility: deployed };
});

const started = (
  main: URL,
  modules: readonly WorkerModule[],
  compatibility: Compatibility,
): Effect.Effect<Miniflare, WorkerStartFailed, Scope.Scope> =>
  Effect.acquireRelease(
    Effect.sync(
      () =>
        new Miniflare({
          modules: Arr.copy(modules),
          compatibilityDate: compatibility.date,
          compatibilityFlags: [...compatibility.flags],
          unsafeRuntimeEnv: tailRuntimeEnv,
        }),
    ),
    (miniflare) => Effect.promise(() => miniflare.dispose()),
  ).pipe(
    Effect.tap((miniflare) =>
      Effect.tryPromise({ try: () => miniflare.ready, catch: (cause) => failed(main, cause) }),
    ),
  );

const workerStarts = (main: URL): Promise<void> =>
  Effect.runPromise(
    bundled(main).pipe(
      Effect.mapError((cause) => failed(main, cause)),
      Effect.flatMap(({ modules, compatibility }) => started(main, modules, compatibility)),
      Effect.asVoid,
      Effect.scoped,
      Effect.provide(nodeServices),
    ),
  );

/** @hime5 yohaku-sync.sync-startup-test.bundling */
const BUNDLING = { timeout: 120_000 };

test("yohaku の同期 Worker は alchemy が deploy するのと同じ束ね方で起動する", BUNDLING, () =>
  expect(workerStarts(new URL("./sync.worker.ts", import.meta.url))).resolves.toBeUndefined(),
);
