import { Schema } from "effect";

/** @hime5 yohaku-protocol.models.manuscript-id */
export const ManuscriptId = Schema.String;

/** @hime5 yohaku-protocol.models.paragraph-id */
export const ParagraphId = Schema.String;

/** @hime5 yohaku-protocol.models.source-id */
export const SourceId = Schema.String;

/** @hime5 yohaku-protocol.models.count */
export const Count = Schema.Finite.check(Schema.isUint32());

/** @hime5 yohaku-protocol.models.paragraph-kind */
export const ParagraphKind = Schema.Enum({
  prose: "prose",
  memo: "memo",
  idea: "idea",
} as const).annotate({
  identifier: "ParagraphKind",
});

/** @hime5 yohaku-protocol.models.title-author */
export const TitleAuthor = Schema.Enum({
  writer: "writer",
  ai: "ai",
} as const).annotate({ identifier: "TitleAuthor" });

/** @hime5 yohaku-protocol.models.title */
export const Title = Schema.Struct({ text: Schema.String, by: TitleAuthor }).annotate({
  identifier: "Title",
});

/** @hime5 yohaku-protocol.models.manuscript */
export const Manuscript = Schema.Struct({
  id: ManuscriptId,
  title: Schema.NullOr(Title),
  excerpt: Schema.String,
  updatedAt: Schema.Int,
}).annotate({ identifier: "Manuscript" });

/** @hime5 yohaku-protocol.models.paragraph */
export const Paragraph = Schema.Struct({ id: ParagraphId, text: Schema.String }).annotate({
  identifier: "Paragraph",
});

/** @hime5 yohaku-protocol.models.classified */
export const Classified = Schema.Struct({ paragraphId: ParagraphId, kind: ParagraphKind }).annotate(
  {
    identifier: "Classified",
  },
);

/** @hime5 yohaku-protocol.models.remark */
export const Remark = Schema.Struct({
  paragraphId: ParagraphId,
  from: Count,
  to: Count,
  rule: Schema.String,
  message: Schema.String,
}).annotate({ identifier: "Remark" });

/** @hime5 yohaku-protocol.models.annotations */
export const Annotations = Schema.Struct({
  title: Schema.NullOr(Title),
  kinds: Schema.Array(Classified),
  remarks: Schema.Array(Remark),
}).annotate({ identifier: "Annotations" });

/** @hime5 yohaku-protocol.models.fact-kind */
export const FactKind = Schema.Enum({
  character: "character",
  voice: "voice",
  event: "event",
  knowledge: "knowledge",
  setting: "setting",
  idea: "idea",
} as const).annotate({ identifier: "FactKind" });

/** @hime5 yohaku-protocol.models.fact */
export const Fact = Schema.Struct({
  kind: FactKind,
  subject: Schema.String,
  body: Schema.String,
  when: Schema.NullOr(Schema.String),
}).annotate({ identifier: "Fact" });

/** @hime5 yohaku-protocol.models.source-origin */
export const SourceOrigin = Schema.Enum({
  manuscript: "manuscript",
  mcp: "mcp",
  agent: "agent",
} as const).annotate({
  identifier: "SourceOrigin",
});

/** @hime5 yohaku-protocol.models.reaction */
export const Reaction = Schema.Enum({
  draftAccepted: "draft-accepted",
  draftRewritten: "draft-rewritten",
  draftKept: "draft-kept",
  remarkDismissed: "remark-dismissed",
  remarkRewritten: "remark-rewritten",
  questionDeferred: "question-deferred",
} as const).annotate({ identifier: "Reaction" });

/** @hime5 yohaku-protocol.models.source */
export const Source = Schema.Struct({
  id: SourceId,
  label: Schema.String,
  origin: SourceOrigin,
  client: Schema.String,
  facts: Count,
  createdAt: Schema.Int,
}).annotate({ identifier: "Source" });
