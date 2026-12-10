import { LOCKED } from "@r_masseater/msch/locked-inputs";
import { lapse } from "@r_masseater/workers-otel/lapse";
import { defineConfig } from "vite-plus";

/** @hime5 yohaku-sync.vite-config.curl */
const CURL =
  "curl --silent --show-error --retry 5 --retry-delay 5 --retry-all-errors --retry-max-time 180 --connect-timeout 10 --max-time 30";

export default defineConfig({
  msch: {
    devDependencies: {
      "テストの D1 と、alchemy と同じ束ね方の起動確認は Miniflare が動かす本物を使う": {
        dependencies: ["miniflare"],
      },
    },
  },
  run: {
    tasks: {
      test: { command: "vp test run", cache: LOCKED },
      dev: { command: "alchemy dev", cache: false },
      deploy: { command: "alchemy deploy", cache: false },
      "deploy:production": {
        command: [
          "alchemy deploy --stage prod --yes",
          `test "$(${CURL} --output /dev/null --write-out '%{http_code}' --request POST --header 'content-type: application/json' --data '{}' https://yohaku.masseater.dev/api/documents)" = 401`,
        ],
        cache: false,
      },
      destroy: { command: "alchemy destroy", cache: false },
    },
  },
  plugins: [lapse()],
  test: {
    isolate: false,
    include: ["**/*.test.ts"],
    server: { deps: { inline: ["@effect/vitest"] } },
  },
});
