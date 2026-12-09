import { Effect } from "effect";

/** @hime5 yohaku-desktop.closing.flushes */
const flushes = new Set<() => Effect.Effect<void>>();

export const beforeClosing = (flush: () => Effect.Effect<void>): (() => void) => {
  flushes.add(flush);
  return () => {
    flushes.delete(flush);
  };
};

export const flushAll: Effect.Effect<void> = Effect.suspend(() =>
  Effect.forEach(flushes, (flush) => flush(), { concurrency: "unbounded", discard: true }),
);
