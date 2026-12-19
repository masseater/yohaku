import {
  tauriAppConfig,
  tauriAppTasks,
  tauriCargoTest,
  tauriReleaseTasks,
} from "@r_masseater/masseater-utils/desktop-shell/vite";
import { cargoInputs } from "@r_masseater/msch/cargo-inputs";
import { Option } from "effect";
import { defineConfig, mergeConfig } from "vite-plus";

/** @hime5 yohaku-desktop.vite-config.app */
const app = tauriAppConfig({ devPort: 1440, viewport: Option.some({ width: 1280, height: 800 }) });

/** @hime5 yohaku-desktop.vite-config.crate */
const crate = {
  crate: "yohaku-desktop",
  input: await cargoInputs({ directory: import.meta.dirname }),
};

export default defineConfig({
  msch: {
    dependencies: {
      "Browsers are auto-instrumented only by the official OpenTelemetry Browser SDK": {
        use: ["instrumentation"],
      },
    },
  },
  ...mergeConfig(app, {
    optimizeDeps: { include: ["effect/crypto"] },
    test: { setupFiles: ["./src/vitest.setup.ts"] },
  }),
  run: {
    tasks: {
      ...tauriAppTasks(),
      ...tauriReleaseTasks(),
      "cargo-test": tauriCargoTest(crate),
      codegen: { command: "node bin/codegen.ts", cache: false },
      "codegen:check": { command: "node bin/codegen.ts --check" },
      verify: { command: [], dependsOn: ["screen", "codegen:check"] },
      "release:windows": {
        command:
          "tauri build --bundles nsis --config src-tauri/tauri.release.conf.json && node bin/collect.ts",
        cache: false,
      },
      "release:macos": {
        command:
          "tauri build --bundles app,dmg --config src-tauri/tauri.release.conf.json && node bin/collect.ts",
        cache: false,
      },
      "release:publish": { command: "node bin/release.ts", cache: false },
    },
  },
});
