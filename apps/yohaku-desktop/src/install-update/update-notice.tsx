import { Option, pipe } from "effect";
import type { ReactNode } from "react";

import type { Release } from "#/api/index.ts";
import { useRelease } from "#/install-update/update.ts";

import { UpdateCard } from "./update-card.tsx";

const card = (release: Release): ReactNode => <UpdateCard release={release} />;

export const UpdateNotice = (): ReactNode => pipe(useRelease(), Option.map(card), Option.getOrNull);
