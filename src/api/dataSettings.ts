import type { SettingsVersionInfo } from "./appAuth";

export type DataArea = "database" | "database.live" | "storage" | "functions" | "assets" | "realtime";

/** Assets → Settings: limits on releases and how many are kept. */
export interface AssetLimits { maxFilesPerRelease: number; maxFileBytes: number; keepReleases: number }

/** Functions → Settings: the project's default run time and each function's own, in seconds. */
export interface FunctionsSettings {
  defaultTimeoutSeconds: number; timeouts: Record<string, number>;
  defaultMemoryMb?: number; defaultMaxInstances?: number;
  /** Each function's own limits, over its code's (only what's set). */
  limits?: Record<string, Partial<{ memoryMb: number; minInstances: number; maxInstances: number; reservedInstances: number; isolate: boolean }>>;
}

export interface LiveConnectionSettings {
  maxConnectionsPerUser: number; maxSubscriptionsPerConnection: number; requestsPerSecond: number; requestBurst: number; maxMessageKb: number;
}

/** A settings area as the console reads it. */
export interface AreaSettings<T> {
  settings: T;
  codeDefault: T;
  source: "code" | "console";
  version: SettingsVersionInfo | null;
  editable: boolean;
  whyReadOnly: string | null;
}

export interface IndexSettings {
  collection: string;
  fields: { path: string; direction: "asc" | "desc" }[];
  kind: "ordered" | "array";
  collectionGroup: boolean;
}

export interface DatabaseSettings {
  indexes: IndexSettings[];
  dropUndeclaredIndexes: boolean;
  ttl: { collection: string; field: string }[];
  history: { enabled: boolean; retentionDays: number };
  writeLimits: { maxDocumentKb: number; maxDepth: number };
  slowQueryMs: number | null;
  expandLimit: number;
  requestLog: { enabled: boolean; sampleRate: number; slowMs: number };
}

export interface StorageSettings {
  maxFileSizeMb: number | null;
  requestLog: { enabled: boolean; sampleRate: number; slowMs: number };
  orphanSweep: { enabled: boolean; intervalHours: number; graceHours: number; prefix: string | null };
}

export interface ArchiveLocation {
  id?: string;
  kind: "code" | "s3";
  s3?: { bucket: string; region: string; serviceUrl: string | null; accessKey: string | null; forcePathStyle: boolean; folder?: string | null } | null;
}

export interface MoveProgress {
  moveId: string; total: number; copied: number; alreadyThere: number; failed: number; bytes: number; lastError: string | null;
  passStartedAt: string | null; passFinishedAt: string | null; passes: number;
}

export interface StorageLocationState {
  active: ArchiveLocation | null;
  activeLabel: string;
  codeLabel: string;
  kinds: string[];
  move: { id: string; phase: "copying" | "ready" | "switched"; startedAt: string; fromLabel: string; toLabel: string } | null;
  progress: MoveProgress | null;
  editable: boolean;
  secretsAvailable: boolean;
}

export interface LocationTest { ok: boolean; steps: { name: string; ok: boolean; error: string | null }[] }

export interface IndexSuggestion extends IndexSettings {
  elapsedMs: number;
  at: string;
  code: string;
}

/** "status, createdAt desc" ⇄ fields. */
export function parseFields(text: string): IndexSettings["fields"] {
  return text.split(",").map((s) => s.trim()).filter(Boolean).map((s) => {
    const [path, dir] = s.split(/\s+/);
    return { path, direction: dir?.toLowerCase() === "desc" ? "desc" : "asc" };
  });
}

export const fieldsText = (fields: IndexSettings["fields"]) =>
  fields.map((f) => (f.direction === "desc" ? `${f.path} desc` : f.path)).join(", ");

export const sameIndex = (a: IndexSettings, b: IndexSettings) =>
  a.collection === b.collection && a.kind === b.kind && a.collectionGroup === b.collectionGroup && fieldsText(a.fields) === fieldsText(b.fields);
