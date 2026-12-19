import { LOCKED } from "@r_masseater/msch/locked-inputs";
import { lapse } from "@r_masseater/workers-otel/lapse";
import { defineConfig } from "vite-plus";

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
        command:
          "alchemy state rm masseater-dev-yohaku-sync/prod/DocumentsJapan && alchemy destroy --stage prod --yes",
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
