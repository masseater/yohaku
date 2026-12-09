import { Schema } from "effect";

import { Count, Fact, Paragraph, SourceOrigin, Title } from "#/document/models.ts";

/** @hime5 yohaku-protocol.sync.sync-host */
export const SYNC_HOST = "yohaku.masseater.dev";
/** @hime5 yohaku-protocol.sync.sync-origin */
export const SYNC_ORIGIN = `https://${SYNC_HOST}`;
/** @hime5 yohaku-protocol.sync.changes-path */
export const CHANGES_PATH = "/api/changes";
/** @hime5 yohaku-protocol.sync.documents-path */
export const DOCUMENTS_PATH = "/api/documents";

/** @hime5 yohaku-protocol.sync.document-kind */
export const DocumentKind = Schema.Enum({
  manuscript: "manuscript",
  source: "source",
} as const).annotate({
  identifier: "DocumentKind",
});

/** @hime5 yohaku-protocol.sync.sync-document */
export const SyncDocument = Schema.Struct({
  kind: DocumentKind,
  id: Schema.String,
  updatedAt: Schema.Int,
  deleted: Schema.Boolean,
  body: Schema.String,
}).annotate({ identifier: "SyncDocument" });

/** @hime5 yohaku-protocol.sync.stored-document */
export const StoredDocument = Schema.Struct({
  ...SyncDocument.fields,
  revision: Schema.Int,
}).annotate({ identifier: "StoredDocument" });

/** @hime5 yohaku-protocol.sync.changes */
export const Changes = Schema.Struct({
  documents: Schema.Array(StoredDocument),
  more: Schema.Boolean,
}).annotate({ identifier: "Changes" });

/** @hime5 yohaku-protocol.sync.pushed */
export const Pushed = Schema.Struct({ documents: Schema.Array(SyncDocument) }).annotate({
  identifier: "Pushed",
});

/** @hime5 yohaku-protocol.sync.sync-status */
export const SyncStatus = Schema.Struct({
  connected: Schema.Boolean,
  syncedAt: Schema.NullOr(Schema.Int),
  pending: Count,
  problem: Schema.NullOr(Schema.String),
}).annotate({ identifier: "SyncStatus" });

/** @hime5 yohaku-protocol.sync.manuscript-body */
export const ManuscriptBody = Schema.Struct({
  title: Schema.NullOr(Title),
  createdAt: Schema.Int,
  paragraphs: Schema.Array(Paragraph),
}).annotate({ identifier: "ManuscriptBody" });

/** @hime5 yohaku-protocol.sync.source-body */
export const SourceBody = Schema.Struct({
  manuscriptId: Schema.NullOr(Schema.String),
  label: Schema.String,
  origin: SourceOrigin,
  client: Schema.String,
  createdAt: Schema.Int,
  facts: Schema.Array(Fact),
}).annotate({ identifier: "SourceBody" });
