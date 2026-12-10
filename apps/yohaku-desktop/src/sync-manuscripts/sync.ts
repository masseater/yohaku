import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Effect, Option } from "effect";
import { useCallback } from "react";
import type { SyncStatus } from "yohaku-protocol";

import { useYohaku } from "#/api/index.ts";

/** @hime5 yohaku-desktop.sync.sync-key */
const SYNC_KEY = ["sync"] as const;
/** @hime5 yohaku-desktop.sync.poll-interval */
const POLL_INTERVAL = 5000;

export const useSyncStatus = (): Option.Option<typeof SyncStatus.Type> => {
  const yohaku = useYohaku();
  const { data } = useQuery(
    queryOptions({
      queryKey: SYNC_KEY,
      queryFn: () => Effect.runPromise(yohaku.syncStatus()),
      refetchInterval: POLL_INTERVAL,
    }),
  );
  return Option.fromNullishOr(data);
};

export const useSyncSignIn = (): Readonly<{ connect: () => void; pending: boolean }> => {
  const yohaku = useYohaku();
  const client = useQueryClient();
  const connecting = useCallback(() => Effect.runPromise(yohaku.beginSyncSignIn()), [yohaku]);
  const refresh = useCallback(() => client.invalidateQueries({ queryKey: SYNC_KEY }), [client]);
  const { mutate, isPending } = useMutation({ mutationFn: connecting, onSuccess: refresh });
  const connect = useCallback(() => {
    mutate();
  }, [mutate]);
  return { connect, pending: isPending };
};
