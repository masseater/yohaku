import { D1 } from "@alchemy.run/cloudflare";
import { RemovalPolicy } from "alchemy";
import { Effect } from "effect";

export const JAPAN_PLACEMENT = { region: "aws:ap-northeast-1" } as const;

const JAPAN_DATABASE_HINT = "apac";

export const japanDatabase = Effect.fn("japanDatabase")(function* japanDatabase(
  id: string,
  migrations: string,
) {
  return yield* D1.Database(`${id}Japan`, {
    primaryLocationHint: JAPAN_DATABASE_HINT,
    migrations,
  }).pipe(RemovalPolicy.protect());
});
