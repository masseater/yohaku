import { describe, expect, it } from "@effect/vitest";
import { QueryClient } from "@tanstack/react-query";
import { Array, Effect, Option, Record, Stream, String, pipe } from "effect";
import type { Scope } from "effect";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import { page, userEvent } from "vite-plus/test/browser";
import type {
  Annotations,
  Fact,
  Manuscript,
  Paragraph,
  ParagraphKind,
  Reaction,
  Source,
  SyncStatus,
} from "yohaku-protocol";

import type { ClaudeStatus, OnboardingStep, Release, Revision, Yohaku } from "#/api/index.ts";
import { Providers } from "#/state.tsx";

import { Screens } from "./screens.tsx";

/** @hime5 yohaku-desktop.screens-test.emotion */
const EMOTION = "胸の奥がじんわりと温かくなった。";
/** @hime5 yohaku-desktop.screens-test.draft */
const DRAFT = ["彩葉の声に、", "かぐやの顔のまま振り向いてしまった。"] as const;
/** @hime5 yohaku-desktop.screens-test.rewrite */
const REWRITE = ["胸に手を当てて、", "鏡から目をそらした。"] as const;
/** @hime5 yohaku-desktop.screens-test.no-when */
const NO_WHEN = Option.getOrNull(Option.none<string>());
/** @hime5 yohaku-desktop.screens-test.ingested */
const INGESTED: readonly (typeof Fact.Type)[] = [
  { kind: "character", subject: "ヤチヨ", body: "8000 年後のかぐや", when: NO_WHEN },
  { kind: "setting", subject: "ツクヨミ", body: "ヤチヨが管理する仮想空間", when: NO_WHEN },
];

/** @hime5 yohaku-desktop.screens-test.saved-at */
const SAVED_AT = 1_794_472_200_000;

const KEPT: readonly Revision[] = [
  { id: "r1", savedAt: SAVED_AT, excerpt: "雨の音で目が覚めた。", characters: 120 },
];

const revisionCalls = (): Pick<
  Yohaku,
  "exportManuscript" | "listRevisions" | "restoreRevision"
> => ({
  exportManuscript: () => Effect.succeed(true),
  listRevisions: () => Effect.succeed(KEPT),
  restoreRevision: () => Effect.void,
});

/** @hime5 yohaku-desktop.screens-test.downloaded */
const DOWNLOADED = 40;

const updateCalls = (
  release: Option.Option<Release>,
): Pick<Yohaku, "checkUpdate" | "installUpdate"> => ({
  checkUpdate: () => Effect.succeed(release),
  installUpdate: () => Stream.concat(Stream.make(DOWNLOADED), Stream.never),
});

type ManuscriptType = typeof Manuscript.Type;
type Paragraphs = readonly (typeof Paragraph.Type)[];
type SourceType = typeof Source.Type;

/** @hime5 yohaku-desktop.screens-test.memo-space */
const MEMO_SPACE = "　";
/** @hime5 yohaku-desktop.screens-test.idea */
const IDEA = "ネタ：";
/** @hime5 yohaku-desktop.screens-test.never */
const NEVER = 0;
/** @hime5 yohaku-desktop.screens-test.synced-at */
const SYNCED_AT = 1_794_472_200_000;
/** @hime5 yohaku-desktop.screens-test.signed-out */
const SIGNED_OUT: typeof SyncStatus.Type = {
  connected: false,
  syncedAt: Option.getOrNull(Option.none<number>()),
  pending: NEVER,
  problem: Option.getOrNull(Option.none<string>()),
};
/** @hime5 yohaku-desktop.screens-test.no-title */
const NO_TITLE = Option.getOrNull(Option.none<ManuscriptType["title"]>());
const ALL_STEPS: readonly OnboardingStep[] = ["setup", "idea-hint", "source-hint"];
const READY: ClaudeStatus = { installed: true, loggedIn: true };

/** @hime5 yohaku-desktop.screens-test.setup */
type Setup = Partial<{
  readonly claude: ClaudeStatus;
  readonly onboarding: readonly OnboardingStep[];
  readonly release: Release;
}>;

/** @hime5 yohaku-desktop.screens-test.calls */
interface Calls {
  readonly reactions: (typeof Reaction.Type)[];
  readonly dismissed: string[];
  readonly saved: Paragraphs[];
  readonly opened: string[];
}

/** @hime5 yohaku-desktop.screens-test.store */
interface Store {
  readonly manuscripts: Readonly<Record<string, ManuscriptType>>;
  readonly paragraphs: Readonly<Record<string, Paragraphs>>;
  readonly sources: readonly SourceType[];
  readonly sync: typeof SyncStatus.Type;
  readonly onboarding: readonly OnboardingStep[];
  readonly claude: ClaudeStatus;
}

/** @hime5 yohaku-desktop.screens-test.backing */
interface Backing {
  readonly read: () => Store;
  readonly write: (update: (store: Store) => Store) => void;
  readonly save: (paragraphs: Paragraphs) => void;
  readonly dismiss: (rule: string) => void;
  readonly react: (reaction: typeof Reaction.Type) => void;
  readonly open: (url: string) => void;
}

const kindOf = (text: string): typeof ParagraphKind.Type => {
  if (String.startsWith(IDEA)(text)) {
    return "idea";
  }
  if (String.includes(MEMO_SPACE)(text)) {
    return "memo";
  }
  return "prose";
};

const remarkIn = ({
  id,
  text,
}: typeof Paragraph.Type): Option.Option<(typeof Annotations.Type)["remarks"][number]> =>
  pipe(
    String.indexOf(EMOTION)(text),
    Option.map((from) => ({
      paragraphId: id,
      from,
      to: from + EMOTION.length,
      rule: "emotion_explained",
      message: "感情の説明",
    })),
  );

const annotationsOf = (paragraphs: Paragraphs): typeof Annotations.Type => ({
  title: NO_TITLE,
  kinds: pipe(
    paragraphs,
    Array.filter(({ text }) => String.isNonEmpty(text)),
    Array.map(({ id, text }) => ({ paragraphId: id, kind: kindOf(text) })),
  ),
  remarks: pipe(paragraphs, Array.map(remarkIn), Array.getSomes),
});

const blankManuscript = (id: string): ManuscriptType => ({
  id,
  title: NO_TITLE,
  excerpt: String.empty,
  updatedAt: NEVER,
});

const manuscriptIn = (store: Readonly<Store>, id: string): ManuscriptType =>
  pipe(
    Option.fromUndefinedOr(store.manuscripts[id]),
    Option.getOrElse(() => blankManuscript(id)),
  );

const paragraphsIn = (store: Readonly<Store>, id: string): Paragraphs =>
  pipe(
    Option.fromUndefinedOr(store.paragraphs[id]),
    Option.getOrElse((): Paragraphs => []),
  );

const ingestedSource = (store: Readonly<Store>, text: string): SourceType => ({
  id: `s${store.sources.length.toString()}`,
  label: text,
  origin: "agent",
  client: "余白",
  facts: INGESTED.length,
  createdAt: NEVER,
});

const withManuscript = (store: Store, manuscript: ManuscriptType): Store => ({
  ...store,
  manuscripts: Record.set(store.manuscripts, manuscript.id, manuscript),
});

const manuscriptCalls = ({
  read,
  write,
  save,
}: Backing): Pick<
  Yohaku,
  "createManuscript" | "listManuscripts" | "openManuscript" | "saveParagraphs" | "setTitle"
> => ({
  listManuscripts: () => Effect.sync(() => Record.values(read().manuscripts)),
  createManuscript: () =>
    Effect.sync(() => {
      const manuscript = blankManuscript(`m${Record.size(read().manuscripts).toString()}`);
      write((store) => withManuscript(store, manuscript));
      return manuscript;
    }),
  openManuscript: (id) =>
    Effect.sync(() => ({
      manuscript: manuscriptIn(read(), id),
      paragraphs: paragraphsIn(read(), id),
    })),
  saveParagraphs: ({ id, paragraphs }) =>
    Effect.sync(() => {
      save(paragraphs);
      write((store) => ({ ...store, paragraphs: Record.set(store.paragraphs, id, paragraphs) }));
    }),
  setTitle: ({ id, text }) =>
    Effect.sync(() => {
      const manuscript = { ...blankManuscript(id), title: { text, by: "writer" as const } };
      write((store) => withManuscript(store, manuscript));
      return manuscript;
    }),
});

const sourceCalls = ({
  read,
  write,
}: Backing): Pick<
  Yohaku,
  "getMcp" | "ingestText" | "listSources" | "revertSource" | "sourceFacts"
> => ({
  listSources: () => Effect.sync(() => read().sources),
  ingestText: (text) =>
    Effect.sync(() => {
      const source = ingestedSource(read(), text);
      write((store) => ({ ...store, sources: pipe(store.sources, Array.prepend(source)) }));
      return source;
    }),
  revertSource: (id) =>
    Effect.sync(() => {
      write((store) => ({
        ...store,
        sources: pipe(
          store.sources,
          Array.filter((source) => source.id !== id),
        ),
      }));
    }),
  getMcp: () => Effect.succeed({ url: "http://127.0.0.1:47210/mcp", token: "token" }),
  sourceFacts: () => Effect.succeed(INGESTED),
});

const onboardingCalls = ({
  read,
  write,
  open,
}: Backing): Pick<
  Yohaku,
  "claudeStatus" | "completeOnboardingStep" | "onboardingDone" | "openExternal"
> => ({
  claudeStatus: () => Effect.sync(() => read().claude),
  onboardingDone: () => Effect.sync(() => read().onboarding),
  completeOnboardingStep: (step) =>
    Effect.sync(() => {
      write((store) => ({ ...store, onboarding: pipe(store.onboarding, Array.append(step)) }));
    }),
  openExternal: (url) =>
    Effect.sync(() => {
      open(url);
    }),
});

const syncCalls = ({ read, write }: Backing): Pick<Yohaku, "beginSyncSignIn" | "syncStatus"> => ({
  syncStatus: () => Effect.sync(() => read().sync),
  beginSyncSignIn: () =>
    Effect.sync(() => {
      write((store) => ({
        ...store,
        sync: { ...store.sync, connected: true, syncedAt: SYNCED_AT },
      }));
    }),
});

const writingCalls = ({
  read,
  dismiss,
  react,
}: Backing): Pick<
  Yohaku,
  "dismissRemark" | "draftFromMemo" | "getAnnotations" | "logReaction" | "rewriteRemark"
> => ({
  getAnnotations: (id) => Effect.sync(() => annotationsOf(paragraphsIn(read(), id))),
  draftFromMemo: () => Stream.fromIterable(DRAFT),
  rewriteRemark: () => Stream.fromIterable(REWRITE),
  dismissRemark: ({ rule }) =>
    Effect.sync(() => {
      dismiss(rule);
    }),
  logReaction: (reaction) =>
    Effect.sync(() => {
      react(reaction);
    }),
});

/** @hime5 yohaku-desktop.screens-test.fake */
type Fake = Readonly<{ yohaku: Yohaku; calls: Readonly<Calls> }>;

const built = (sources: readonly (typeof Source.Type)[], setup: Setup): Fake => {
  const calls: Calls = { reactions: [], dismissed: [], saved: [], opened: [] };
  let store: Store = {
    manuscripts: Record.empty(),
    paragraphs: Record.empty(),
    sources,
    sync: SIGNED_OUT,
    onboarding: setup.onboarding ?? ALL_STEPS,
    claude: setup.claude ?? READY,
  };
  const backing: Backing = {
    read: () => store,
    write: (update) => {
      store = update(store);
    },
    save: (paragraphs) => {
      calls.saved.push(paragraphs);
    },
    dismiss: (rule) => {
      calls.dismissed.push(rule);
    },
    react: (reaction) => {
      calls.reactions.push(reaction);
    },
    open: (url) => {
      calls.opened.push(url);
    },
  };
  return {
    calls,
    yohaku: {
      ...manuscriptCalls(backing),
      ...sourceCalls(backing),
      ...syncCalls(backing),
      ...writingCalls(backing),
      ...onboardingCalls(backing),
      ...updateCalls(Option.fromUndefinedOr(setup.release)),
      ...revisionCalls(),
    },
  };
};

const fakeYohaku = (sources: readonly (typeof Source.Type)[]): Fake => built(sources, {});

const fakeWith = (setup: Setup): Fake => built([], setup);

const firstRun = (claude: ClaudeStatus): Fake => fakeWith({ onboarding: [], claude });

const ideaHintPending = (): Fake => fakeWith({ onboarding: ["setup", "source-hint"] });

const updateReady = (release: Release): Fake => fakeWith({ release });

/** @hime5 yohaku-desktop.screens-test.body */
const body = page.getByRole("textbox", { name: "本文" });

/** @hime5 yohaku-desktop.screens-test.main */
const main = page.getByRole("main");

/** @hime5 yohaku-desktop.screens-test.settled */
const settled = Effect.promise(() => document.fonts.ready);

/** @hime5 yohaku-desktop.screens-test.mounted */
type Mounted = Readonly<{ container: HTMLDivElement; root: Root }>;

const attach = (yohaku: Yohaku): Effect.Effect<Mounted> =>
  Effect.sync(() => {
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    root.render(
      <Providers client={new QueryClient()} yohaku={yohaku}>
        <Screens />
      </Providers>,
    );
    return { container, root };
  });

const mount = (yohaku: Yohaku): Effect.Effect<void, never, Scope.Scope> =>
  Effect.acquireRelease(attach(yohaku), ({ container, root }) =>
    Effect.sync(() => {
      root.unmount();
      container.remove();
      document.documentElement.classList.remove("dark");
    }),
  ).pipe(Effect.asVoid);

/** @hime5 yohaku-desktop.screens-test.paused */
const PAUSED = { timeout: 5000 };
/** @hime5 yohaku-desktop.screens-test.missing */
const MISSING = { installed: false, loggedIn: false };
/** @hime5 yohaku-desktop.screens-test.logged-out */
const LOGGED_OUT = { installed: true, loggedIn: false };
/** @hime5 yohaku-desktop.screens-test.guide */
const GUIDE = "https://code.claude.com/docs/ja/quickstart";

/** @hime5 yohaku-desktop.screens-test.claude */
const claude = page.getByRole("region", { name: "Claude Code" });
/** @hime5 yohaku-desktop.screens-test.setting */
const setting = page.getByRole("region", { name: "作品の設定" });

describe("onboarding", () => {
  it.live("puts the setting in and starts writing", () =>
    Effect.gen(function* test() {
      yield* mount(firstRun(READY).yohaku);
      yield* Effect.promise(() =>
        expect.element(claude.getByText("ログイン済み"), PAUSED).toBeVisible(),
      );
      yield* Effect.promise(() =>
        userEvent.fill(setting.getByRole("textbox", { name: "URL か文章" }), "ヤチヨの設定メモ"),
      );
      yield* Effect.promise(() =>
        userEvent.click(setting.getByRole("button", { name: "取り込む" })),
      );
      yield* Effect.promise(() =>
        expect
          .element(page.getByRole("list", { name: "ヤチヨの設定メモ" }).getByText("ヤチヨ"), PAUSED)
          .toBeVisible(),
      );
      yield* settled;
      yield* Effect.promise(() => expect(main).toMatchScreenshot("onboarding"));
      yield* Effect.promise(() =>
        userEvent.click(page.getByRole("button", { name: "書き始める" })),
      );
      yield* Effect.promise(() => expect.element(body, PAUSED).toBeVisible());
    }),
  );

  it.live("sends a writer without Claude Code to the install guide", () =>
    Effect.gen(function* test() {
      const fake = firstRun(MISSING);
      yield* mount(fake.yohaku);
      yield* Effect.promise(() =>
        userEvent.click(claude.getByRole("button", { name: "Claude Code を入れる" })),
      );

      expect(fake.calls.opened).toStrictEqual([GUIDE]);
    }),
  );

  it.live("shows the login command when Claude Code is signed out", () =>
    Effect.gen(function* test() {
      yield* mount(firstRun(LOGGED_OUT).yohaku);
      yield* Effect.promise(() =>
        expect.element(claude.getByText("claude auth login"), PAUSED).toBeVisible(),
      );
    }),
  );
});

describe("hints", () => {
  it.live("points at the first idea once", () =>
    Effect.gen(function* test() {
      yield* mount(ideaHintPending().yohaku);
      yield* Effect.promise(() => userEvent.click(body));
      yield* Effect.promise(() => userEvent.keyboard(`${IDEA}ヤチヨはたまにかぐやの姿で遊ぶ`));
      const beacon = page.getByRole("button", { name: "ネタ" });
      yield* Effect.promise(() => expect.element(beacon, PAUSED).toBeVisible());
      yield* Effect.promise(() => userEvent.click(beacon));
      yield* Effect.promise(() => userEvent.click(page.getByRole("button", { name: "わかった" })));
      yield* Effect.promise(() => expect.element(beacon).not.toBeInTheDocument());
    }),
  );
});

/** @hime5 yohaku-desktop.screens-test.watching-memo */
const WATCHING_MEMO = {
  id: "watching",
  label: "第 1 話の視聴メモ",
  origin: "mcp" as const,
  client: "Claude Code",
  facts: 14,
  createdAt: 0,
};

/** @hime5 yohaku-desktop.screens-test.sources-list */
const sourcesList = page.getByRole("list", { name: "取り込んだ資料" });

/** @hime5 yohaku-desktop.screens-test.open-sources */
const openSources = Effect.promise(() =>
  userEvent.click(
    page.getByRole("navigation", { name: "画面" }).getByRole("button", { name: "資料" }),
  ),
);

describe("sources", () => {
  it.live("lists sources with who added them", () =>
    Effect.gen(function* test() {
      yield* mount(fakeYohaku([WATCHING_MEMO]).yohaku);
      yield* openSources;
      yield* Effect.promise(() =>
        expect.element(sourcesList.getByText("Claude Code")).toBeVisible(),
      );
      yield* settled;
      yield* Effect.promise(() => expect(main).toMatchScreenshot("sources"));
    }),
  );

  it.live("ingests a URL and reverts a source", () =>
    Effect.gen(function* test() {
      yield* mount(fakeYohaku([WATCHING_MEMO]).yohaku);
      yield* openSources;
      yield* Effect.promise(() =>
        userEvent.fill(
          page.getByRole("textbox", { name: "URL か文章" }),
          "https://dic.pixiv.net/a/ヤチヨ",
        ),
      );
      yield* Effect.promise(() => userEvent.click(page.getByRole("button", { name: "取り込む" })));
      yield* Effect.promise(() =>
        expect.element(sourcesList.getByText("https://dic.pixiv.net/a/ヤチヨ")).toBeVisible(),
      );
      const row = sourcesList.getByRole("listitem").filter({ hasText: WATCHING_MEMO.label });
      yield* Effect.promise(() => userEvent.click(row.getByRole("button", { name: "戻す" })));
      yield* Effect.promise(() =>
        expect.element(sourcesList.getByText(WATCHING_MEMO.label)).not.toBeInTheDocument(),
      );
    }),
  );
});

/** @hime5 yohaku-desktop.screens-test.open-manuscripts */
const openManuscripts = Effect.promise(() =>
  userEvent.click(
    page.getByRole("navigation", { name: "画面" }).getByRole("button", { name: "原稿" }),
  ),
);

describe("sync", () => {
  it.live("signs in from the manuscript list and shows when it last synced", () =>
    Effect.gen(function* test() {
      yield* mount(fakeYohaku([]).yohaku);
      yield* openManuscripts;
      yield* Effect.promise(() =>
        userEvent.click(page.getByRole("button", { name: "同期を始める" })),
      );
      yield* Effect.promise(() =>
        expect.element(page.getByText("同期済み", { exact: false })).toBeVisible(),
      );
      yield* settled;
      yield* Effect.promise(() => expect(main).toMatchScreenshot("synced"));
    }),
  );
});

/** @hime5 yohaku-desktop.screens-test.version */
const VERSION = "0.2.0";

/** @hime5 yohaku-desktop.screens-test.notice */
const notice = page.getByRole("complementary", { name: "更新" });

describe("update", () => {
  it.live("offers the new release and shows the download", () =>
    Effect.gen(function* test() {
      yield* mount(updateReady({ version: VERSION }).yohaku);
      yield* Effect.promise(() => expect.element(notice.getByText(VERSION), PAUSED).toBeVisible());
      yield* settled;
      yield* Effect.promise(() => expect(notice).toMatchScreenshot("update"));
      yield* Effect.promise(() =>
        userEvent.click(notice.getByRole("button", { name: "更新して再起動" })),
      );
      yield* Effect.promise(() =>
        expect.element(notice.getByText(`更新中 ${DOWNLOADED.toString()}%`), PAUSED).toBeVisible(),
      );
    }),
  );

  it.live("opens the notes of the new release", () =>
    Effect.gen(function* test() {
      const { yohaku, calls } = updateReady({ version: VERSION });
      yield* mount(yohaku);
      yield* Effect.promise(() => userEvent.click(notice.getByRole("button", { name: VERSION })));

      expect(calls.opened).toStrictEqual([
        `https://github.com/masseater/yohaku/releases/tag/yohaku-v${VERSION}`,
      ]);
    }),
  );

  it.live("stays out of the way without a new release", () =>
    Effect.gen(function* test() {
      yield* mount(fakeYohaku([]).yohaku);
      yield* Effect.promise(() => expect.element(page.getByRole("main"), PAUSED).toBeVisible());
      yield* Effect.promise(() => expect.element(notice).not.toBeInTheDocument());
    }),
  );
});

/** @hime5 yohaku-desktop.screens-test.opening */
const OPENING = "鏡の中で、かぐやの顔が笑っていた。";
/** @hime5 yohaku-desktop.screens-test.prose */
const PROSE = `${OPENING}${EMOTION}`;
/** @hime5 yohaku-desktop.screens-test.memo */
const MEMO = "彩葉に見られる　ヤチヨ焦る　ふりは続ける？";
/** @hime5 yohaku-desktop.screens-test.stalled */
const STALLED = { timeout: 15_000 };
/** @hime5 yohaku-desktop.screens-test.stalled-test */
const STALLED_TEST = 30_000;
/** @hime5 yohaku-desktop.screens-test.drafted */
const DRAFTED = pipe(DRAFT, Array.join(String.empty));
/** @hime5 yohaku-desktop.screens-test.rewritten */
const REWRITTEN = pipe(REWRITE, Array.join(String.empty));

const written = (text: string): Effect.Effect<void> =>
  Effect.promise(() => userEvent.click(body)).pipe(
    Effect.andThen(Effect.promise(() => userEvent.keyboard(text))),
  );

/** @hime5 yohaku-desktop.screens-test.remark */
const remark = page.getByRole("complementary", { name: "感情の説明" });
/** @hime5 yohaku-desktop.screens-test.draft-region */
const draft = page.getByRole("region", { name: "下書き" });

/** @hime5 yohaku-desktop.screens-test.remarked */
const remarked = Effect.promise(() => expect.element(remark, PAUSED).toBeVisible());

/** @hime5 yohaku-desktop.screens-test.scopes */
const scopes = { remark, draft } as const;

const pressed = (scope: keyof typeof scopes, name: string): Effect.Effect<void> =>
  Effect.promise(() => userEvent.click(scopes[scope].getByRole("button", { name })));

/** @hime5 yohaku-desktop.screens-test.starts-blank */
const startsBlank = Effect.gen(function* startsBlank() {
  yield* mount(fakeYohaku([]).yohaku);
  yield* Effect.promise(() => expect.element(body).toHaveFocus());
  yield* settled;
  yield* Effect.promise(() => expect(main).toMatchScreenshot("blank"));
});

/** @hime5 yohaku-desktop.screens-test.annotates */
const annotates = Effect.gen(function* annotates() {
  yield* mount(fakeYohaku([]).yohaku);
  yield* written(`${PROSE}{Enter}${MEMO}`);
  yield* remarked;
  yield* settled;
  yield* Effect.promise(() => expect(main).toMatchScreenshot("annotated"));
});

/** @hime5 yohaku-desktop.screens-test.keeps-remark */
const keepsRemark = Effect.gen(function* keepsRemark() {
  const fake = fakeYohaku([]);
  yield* mount(fake.yohaku);
  yield* written(PROSE);
  yield* remarked;
  yield* pressed("remark", "残す");
  yield* Effect.promise(() => expect.element(remark).not.toBeInTheDocument());

  expect(fake.calls.dismissed).toStrictEqual(["emotion_explained"]);
});

/** @hime5 yohaku-desktop.screens-test.rewrites-remark */
const rewritesRemark = Effect.gen(function* rewritesRemark() {
  const fake = fakeYohaku([]);
  yield* mount(fake.yohaku);
  yield* written(PROSE);
  yield* remarked;
  yield* pressed("remark", "書き直させる");
  yield* Effect.promise(() => expect.element(remark.getByText(REWRITTEN)).toBeVisible());
  yield* pressed("remark", "置き換える");
  yield* Effect.promise(() =>
    expect.element(body.getByText(`${OPENING}${REWRITTEN}`)).toBeVisible(),
  );

  expect(fake.calls.reactions).toStrictEqual(["remark-rewritten"]);
});

/** @hime5 yohaku-desktop.screens-test.drafts-memo */
const draftsMemo = Effect.gen(function* draftsMemo() {
  const fake = fakeYohaku([]);
  yield* mount(fake.yohaku);
  yield* written(`${PROSE}{Enter}${MEMO}`);
  yield* Effect.promise(() => expect.element(draft.getByText(DRAFTED), STALLED).toBeVisible());
  yield* settled;
  yield* Effect.promise(() => expect(main).toMatchScreenshot("drafted"));
  yield* pressed("draft", "本文にする");
  yield* Effect.promise(() => expect.element(body.getByText(DRAFTED)).toBeVisible());
  yield* Effect.promise(() => expect.element(body.getByText(MEMO)).not.toBeInTheDocument());

  expect(fake.calls.reactions).toStrictEqual(["draft-accepted"]);
});

describe("writing", () => {
  it.live("starts on a blank page with the cursor in the body", () => startsBlank);

  it.live("labels memos and points at explained feelings once typing pauses", () => annotates);

  it.live("keeps a remark the writer wants to keep", () => keepsRemark);

  it.live("replaces the marked words with a rewrite", () => rewritesRemark);

  it.live("drafts prose from a memo when the writer stops at it", () => draftsMemo, STALLED_TEST);
});
