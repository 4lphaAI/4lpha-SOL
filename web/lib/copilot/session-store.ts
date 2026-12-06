import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ChatMessage } from "../llm";

export type SessionRecord = {
  id: string;
  ownerSession?: boolean;
  walletAddress?: string | null;
  messages: ChatMessage[];
  answers: { strategyId?: string; market?: string; preset?: string; amountMicro?: string };
  lastActive: number;
  turns?: number;
  windowStart?: number | null;
  /** Paper account and order drafts; validated on load (restoreOrderState). */
  orderState?: unknown;
};

export interface SessionStore {
  load(id: string): Promise<SessionRecord | null>;
  save(session: SessionRecord): Promise<void>;
}

export class FileSessionStore implements SessionStore {
  constructor(private readonly directory = path.join(process.cwd(), ".data", "sessions")) {}

  private file(id: string): string {
    if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) throw new Error("Invalid session id.");
    return path.join(this.directory, `${id}.json`);
  }

  async load(id: string): Promise<SessionRecord | null> {
    try {
      const parsed: unknown = JSON.parse(await readFile(this.file(id), "utf8"));
      if (!isSessionRecord(parsed) || parsed.id !== id) return null;
      return {
        ...parsed,
        turns: parsed.turns ?? 0,
        windowStart: parsed.windowStart ?? null,
        ownerSession: parsed.ownerSession === true,
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT" || error instanceof SyntaxError) return null;
      throw error;
    }
  }

  async save(session: SessionRecord): Promise<void> {
    const file = this.file(session.id);
    await mkdir(this.directory, { recursive: true });
    await writeFile(file, JSON.stringify(session), { encoding: "utf8", mode: 0o600 });
  }
}

function isSessionRecord(value: unknown): value is SessionRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<SessionRecord>;
  return typeof record.id === "string" && Array.isArray(record.messages) && !!record.answers && typeof record.answers === "object" && typeof record.lastActive === "number";
}

const stores = globalThis as typeof globalThis & { __copilotSessionStore?: SessionStore };

export function getSessionStore(): SessionStore {
  return (stores.__copilotSessionStore ??= new FileSessionStore());
}
