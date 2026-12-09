import type { EditorView } from "@codemirror/view";
import { Duration, HashSet, Option } from "effect";
import { Atom } from "effect/reactivity";
import type { Paragraph, Title } from "yohaku-protocol";

import type { Placed } from "./remark-layout.ts";

/** @hime5 yohaku-desktop.writing-atoms.draft-request */
export interface DraftRequest {
  readonly paragraphId: string;
  readonly attempt: number;
}

/** @hime5 yohaku-desktop.writing-atoms.pause */
const PAUSE = Duration.fromInputUnsafe("1200 millis");
/** @hime5 yohaku-desktop.writing-atoms.stall */
const STALL = Duration.fromInputUnsafe("8 seconds");
/** @hime5 yohaku-desktop.writing-atoms.no-title */
export const NO_TITLE = Option.getOrNull(Option.none<typeof Title.Type>());

/**
 * @hime5 yohaku-desktop.writing-atoms.paragraphs-atom
 * @internal
 */
export const paragraphsAtom = Atom.make<readonly (typeof Paragraph.Type)[]>([]);
/**
 * @hime5 yohaku-desktop.writing-atoms.paused-atom
 * @internal
 */
export const pausedAtom = Atom.debounce(paragraphsAtom, PAUSE);
/**
 * @hime5 yohaku-desktop.writing-atoms.stalled-atom
 * @internal
 */
export const stalledAtom = Atom.debounce(paragraphsAtom, STALL);
/**
 * @hime5 yohaku-desktop.writing-atoms.editor-atom
 * @internal
 */
export const editorAtom = Atom.make(Option.none<EditorView>());
/**
 * @hime5 yohaku-desktop.writing-atoms.placed-atom
 * @internal
 */
export const placedAtom = Atom.make<readonly Placed[]>([]);
/**
 * @hime5 yohaku-desktop.writing-atoms.manuscript-id-atom
 * @internal
 */
export const manuscriptIdAtom = Atom.make(Option.none<string>());
/**
 * @hime5 yohaku-desktop.writing-atoms.draft-request-atom
 * @internal
 */
export const draftRequestAtom = Atom.make(Option.none<DraftRequest>());
/**
 * @hime5 yohaku-desktop.writing-atoms.kept-atom
 * @internal
 */
export const keptAtom = Atom.make(HashSet.empty<string>());
/**
 * @hime5 yohaku-desktop.writing-atoms.title-atom
 * @internal
 */
export const titleAtom = Atom.make<typeof Title.Type | null>(NO_TITLE);
/**
 * @hime5 yohaku-desktop.writing-atoms.rewriting-atom
 * @internal
 */
export const rewritingAtom = Atom.make(Option.none<string>());
/**
 * @hime5 yohaku-desktop.writing-atoms.opened-paragraphs-atom
 * @internal
 */
export const openedParagraphsAtom = Atom.make<readonly (typeof Paragraph.Type)[]>([]);
