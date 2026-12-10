import { startScreenTelemetry } from "@r_masseater/masseater-utils/desktop-shell/telemetry";
import { followColorScheme } from "@r_masseater/masseater-utils/ui/color-scheme";
import { QueryClient } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { tauriYohaku } from "#/api/index.ts";

import { Screens } from "./screens.tsx";
import { Providers } from "./state.tsx";
import { behaveLikeAnApp } from "./window.ts";

startScreenTelemetry("yohaku-desktop-screen");

followColorScheme();

/** @hime5 yohaku-desktop.main.root */
const root = document.querySelector("#root");

if (root !== null) {
  createRoot(root).render(
    <StrictMode>
      <Providers client={new QueryClient()} yohaku={tauriYohaku}>
        <Screens />
      </Providers>
    </StrictMode>,
  );
  behaveLikeAnApp();
}
