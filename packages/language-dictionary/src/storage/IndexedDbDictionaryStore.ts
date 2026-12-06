import { DictionaryCandidateSchema, DictionaryEntrySchema } from "../types.js";
import type { DictionaryCandidate, DictionaryEntry } from "../types.js";
import type { DictionaryStore } from "./DictionaryStore.js";

const DB_VERSION = 1;
const ENTRIES = "entries";
const CANDIDATES = "candidates";

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed."));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("IndexedDB transaction aborted."));
    transaction.onerror = () => reject(transaction.error ?? new Error("IndexedDB transaction failed."));
  });
}

export class IndexedDbDictionaryStore implements DictionaryStore {
  private constructor(private readonly db: IDBDatabase) {}

  static async open(
    databaseName = "gersa-language-dictionary",
    indexedDBFactory: IDBFactory = indexedDB
  ): Promise<IndexedDbDictionaryStore> {
    const request = indexedDBFactory.open(databaseName, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(ENTRIES)) db.createObjectStore(ENTRIES, { keyPath: "entry_id" });
      if (!db.objectStoreNames.contains(CANDIDATES)) db.createObjectStore(CANDIDATES, { keyPath: "candidate_id" });
    };
    const db = await requestResult(request);
    return new IndexedDbDictionaryStore(db);
  }

  async listEntries(): Promise<DictionaryEntry[]> {
    const tx = this.db.transaction(ENTRIES, "readonly");
    const done = transactionDone(tx);
    const rows = await requestResult(tx.objectStore(ENTRIES).getAll());
    await done;
    return rows.map((row) => DictionaryEntrySchema.parse(row));
  }

  async listCandidates(): Promise<DictionaryCandidate[]> {
    const tx = this.db.transaction(CANDIDATES, "readonly");
    const done = transactionDone(tx);
    const rows = await requestResult(tx.objectStore(CANDIDATES).getAll());
    await done;
    return rows.map((row) => DictionaryCandidateSchema.parse(row));
  }

  async getCandidate(candidateId: string): Promise<DictionaryCandidate | null> {
    const tx = this.db.transaction(CANDIDATES, "readonly");
    const done = transactionDone(tx);
    const row = await requestResult(tx.objectStore(CANDIDATES).get(candidateId));
    await done;
    return row ? DictionaryCandidateSchema.parse(row) : null;
  }

  async saveCandidate(candidate: DictionaryCandidate): Promise<void> {
    const valid = DictionaryCandidateSchema.parse(candidate);
    const tx = this.db.transaction(CANDIDATES, "readwrite");
    const done = transactionDone(tx);
    tx.objectStore(CANDIDATES).put(valid);
    await done;
  }

  async saveEntry(entry: DictionaryEntry): Promise<void> {
    const valid = DictionaryEntrySchema.parse(entry);
    const tx = this.db.transaction(ENTRIES, "readwrite");
    const done = transactionDone(tx);
    tx.objectStore(ENTRIES).put(valid);
    await done;
  }

  async approveCandidateAtomically(
    candidateId: string,
    entry: DictionaryEntry,
    reviewedBy: string,
    reviewedAt: string
  ): Promise<void> {
    const validEntry = DictionaryEntrySchema.parse(entry);
    const tx = this.db.transaction([ENTRIES, CANDIDATES], "readwrite");
    const done = transactionDone(tx);
    const candidates = tx.objectStore(CANDIDATES);
    const current = await requestResult(candidates.get(candidateId));
    if (!current || current.state !== "pending") {
      tx.abort();
      throw new Error("Only a pending candidate can be approved.");
    }
    const updated = DictionaryCandidateSchema.parse({
      ...current,
      state: "approved",
      reviewed_by: reviewedBy,
      reviewed_at: reviewedAt
    });
    tx.objectStore(ENTRIES).put(validEntry);
    candidates.put(updated);
    await done;
  }

  close(): void {
    this.db.close();
  }
}
