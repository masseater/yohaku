import { Facet, StateEffect, StateField } from "@codemirror/state";
import type { EditorState } from "@codemirror/state";
import { Decoration, EditorView, WidgetType } from "@codemirror/view";
import type { DecorationSet } from "@codemirror/view";
import { Array, Option, Record, pipe } from "effect";

import { lineOf } from "./paragraph-ids.ts";

/** @hime5 yohaku-desktop.memo-draft.draft */
export interface Draft {
  readonly text: string;
  readonly done: boolean;
}

/** @hime5 yohaku-desktop.model.memo-draft.draft-actions */
export interface DraftActions {
  readonly accept: (paragraphId: string) => void;
  readonly rewrite: (paragraphId: string) => void;
  readonly keep: (paragraphId: string) => void;
}

/** @hime5 yohaku-desktop.memo-draft.drafts */
export type Drafts = Readonly<Record<string, Draft>>;

/** @hime5 yohaku-desktop.memo-draft.after-line */
const AFTER_LINE = 1;
/** @hime5 yohaku-desktop.memo-draft.accept */
const ACCEPT = "本文にする";
/** @hime5 yohaku-desktop.memo-draft.rewrite */
const REWRITE = "書き直させる";
/** @hime5 yohaku-desktop.memo-draft.keep */
const KEEP = "メモのまま";
/** @hime5 yohaku-desktop.memo-draft.primary */
const PRIMARY =
  "h-8 rounded-md bg-primary px-3.5 text-sm text-primary-foreground disabled:opacity-50";
/** @hime5 yohaku-desktop.memo-draft.secondary */
const SECONDARY = "h-8 rounded-md border px-3.5 text-sm disabled:opacity-50";

/** @hime5 yohaku-desktop.memo-draft.draft-actions */
export const draftActions = Facet.define<DraftActions, Option.Option<DraftActions>>({
  combine: (values) => Array.head(values),
});

/** @hime5 yohaku-desktop.memo-draft.draft-set */
export const draftSet = StateEffect.define<Readonly<{ paragraphId: string; draft: Draft }>>();
/** @hime5 yohaku-desktop.memo-draft.draft-closed */
export const draftClosed = StateEffect.define<string>();

const applied = (drafts: Drafts, effect: StateEffect<unknown>): Drafts => {
  if (effect.is(draftSet)) {
    return Record.set(drafts, effect.value.paragraphId, effect.value.draft);
  }
  if (effect.is(draftClosed)) {
    return Record.remove(drafts, effect.value);
  }
  return drafts;
};

/** @hime5 yohaku-desktop.memo-draft.button-spec */
interface ButtonSpec {
  readonly label: string;
  readonly style: string;
  readonly enabled: boolean;
  readonly press: () => void;
}

const buttonOf = ({ label, style, enabled, press }: ButtonSpec): HTMLButtonElement => {
  const element = document.createElement("button");
  element.type = "button";
  element.textContent = label;
  element.className = style;
  element.disabled = !enabled;
  element.addEventListener("click", press);
  return element;
};

const paragraphOf = (content: string): HTMLParagraphElement => {
  const text = document.createElement("p");
  text.className = "yohaku-draft-text";
  text.textContent = content;
  return text;
};

class DraftWidget extends WidgetType {
  public readonly paragraphId: string;
  public readonly draft: Draft;

  public constructor(paragraphId: string, draft: Draft) {
    super();
    this.paragraphId = paragraphId;
    this.draft = draft;
  }

  public override eq(other: WidgetType): boolean {
    return (
      other instanceof DraftWidget &&
      other.paragraphId === this.paragraphId &&
      other.draft.text === this.draft.text &&
      other.draft.done === this.draft.done
    );
  }

  public override toDOM(view: EditorView): HTMLElement {
    const box = document.createElement("section");
    box.className = "yohaku-draft";
    box.setAttribute("aria-label", "下書き");
    box.append(paragraphOf(this.draft.text));
    const actions = view.state.facet(draftActions);
    if (Option.isSome(actions)) {
      box.append(this.buttons(actions.value));
    }
    return box;
  }

  private buttons({ accept, rewrite, keep }: DraftActions): HTMLElement {
    const row = document.createElement("div");
    row.className = "flex gap-2";
    const { paragraphId, draft } = this;
    row.append(
      buttonOf({
        label: ACCEPT,
        style: PRIMARY,
        enabled: draft.done,
        press: () => {
          accept(paragraphId);
        },
      }),
      buttonOf({
        label: REWRITE,
        style: SECONDARY,
        enabled: draft.done,
        press: () => {
          rewrite(paragraphId);
        },
      }),
      buttonOf({
        label: KEEP,
        style: SECONDARY,
        enabled: true,
        press: () => {
          keep(paragraphId);
        },
      }),
    );
    return row;
  }
}

const widgetsOf = (state: EditorState, drafts: Drafts): DecorationSet =>
  Decoration.set(
    pipe(
      Record.toEntries(drafts),
      Array.map(([paragraphId, draft]) =>
        pipe(
          lineOf(paragraphId)(state),
          Option.map((number) =>
            Decoration.widget({
              widget: new DraftWidget(paragraphId, draft),
              block: true,
              side: AFTER_LINE,
            }).range(state.doc.line(number).to),
          ),
        ),
      ),
      Array.getSomes,
    ),
    true,
  );

/** @hime5 yohaku-desktop.memo-draft.drafts-field */
export const draftsField = StateField.define<Drafts>({
  create: () => Record.empty(),
  update: (drafts, transaction) => {
    let next = drafts;
    for (const effect of transaction.effects) {
      next = applied(next, effect);
    }
    return next;
  },
  provide: (field) =>
    EditorView.decorations.compute([field], (state) => widgetsOf(state, state.field(field))),
});

export const draftOf =
  (paragraphId: string) =>
  (state: EditorState): Option.Option<Draft> =>
    Record.get(state.field(draftsField), paragraphId);
