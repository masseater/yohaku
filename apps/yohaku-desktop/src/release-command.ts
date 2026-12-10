import { runMain } from "@r_masseater/masseater-utils/node-main";
import { mustSucceed, succeeds } from "@r_masseater/masseater-utils/process";
import { Config, DateTime, Effect, FileSystem, Path, Schema } from "effect";

import { installers } from "./release-installers.ts";

/** @hime5 yohaku-desktop.release-command.feed */
const FEED = "yohaku-updater";

/** @hime5 yohaku-desktop.release-command.feed-title */
const FEED_TITLE = "余白: 更新の配信";

/** @hime5 yohaku-desktop.release-command.latest */
const LATEST = "latest.json";

/** @hime5 yohaku-desktop.release-command.signature */
const SIGNATURE = ".sig";

/** @hime5 yohaku-desktop.release-command.platform */
const Platform = Schema.Struct({ url: Schema.String, signature: Schema.String });

/** @hime5 yohaku-desktop.release-command.latest-json */
const LatestJson = Schema.fromJsonString(
  Schema.Struct({
    version: Schema.String,
    notes: Schema.String,
    pub_date: Schema.String,
    platforms: Schema.Struct({ "windows-x86_64": Platform, "darwin-aarch64": Platform }),
  }),
);

const signatureOf = Effect.fn("release.signatureOf")(function* signatureOf(file: string) {
  const fileSystem = yield* FileSystem.FileSystem;
  const built = yield* fileSystem.exists(file);
  if (!built) {
    return yield* Effect.die(`${file} is missing; the installers were built from another revision`);
  }
  return yield* fileSystem.readFileString(`${file}${SIGNATURE}`);
});

/** @hime5 yohaku-desktop.release-command.ensure-feed */
const ensureFeed = Effect.gen(function* ensureFeed() {
  const repository = yield* Config.String("GITHUB_REPOSITORY");
  const sha = yield* Config.String("GITHUB_SHA");
  const exists = yield* succeeds({
    command: "gh",
    args: ["release", "view", FEED, "--repo", repository],
  });
  if (!exists) {
    yield* mustSucceed({
      command: "gh",
      args: [
        "release",
        "create",
        FEED,
        "--repo",
        repository,
        "--target",
        sha,
        "--latest=false",
        "--title",
        FEED_TITLE,
        "--notes",
        "",
      ],
    });
  }
});

const latestFor = Effect.fn("release.latestFor")(function* latestFor(tag: string) {
  const path = yield* Path.Path;
  const repository = yield* Config.String("GITHUB_REPOSITORY");
  const { version, windows, mac } = yield* installers;
  const windowsSignature = yield* signatureOf(windows);
  const macSignature = yield* signatureOf(mac);
  const download = `https://github.com/${repository}/releases/download/${tag}`;
  const now = yield* DateTime.now;
  return yield* Schema.encodeEffect(LatestJson)({
    version,
    notes: "",
    pub_date: DateTime.formatIso(now),
    platforms: {
      "windows-x86_64": {
        url: `${download}/${path.basename(windows)}`,
        signature: windowsSignature,
      },
      "darwin-aarch64": { url: `${download}/${path.basename(mac)}`, signature: macSignature },
    },
  });
});

const publishFeed = Effect.fn("release.publishFeed")(function* publishFeed(tag: string) {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const repository = yield* Config.String("GITHUB_REPOSITORY");
  const { output } = yield* installers;
  const latest = yield* latestFor(tag);
  const latestFile = path.join(output, LATEST);
  yield* fileSystem.writeFileString(latestFile, latest);
  yield* ensureFeed;
  yield* mustSucceed({
    command: "gh",
    args: ["release", "upload", FEED, latestFile, "--repo", repository, "--clobber"],
  });
});

export const runRelease = (): void => {
  runMain("yohaku-release")(Config.String("RELEASE_TAG").pipe(Effect.flatMap(publishFeed)));
};
