import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { INITIAL_SEED } from "./seed";
import type {
  QuoteRequest,
  ServiceItem,
  ShowcaseProject,
  SiteSettings,
  StoreSnapshot,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

let writeQueue: Promise<unknown> = Promise.resolve();

async function ensureStoreFile(): Promise<StoreSnapshot> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoreSnapshot>;
    return {
      services: Array.isArray(parsed.services)
        ? parsed.services
        : INITIAL_SEED.services,
      requests: Array.isArray(parsed.requests)
        ? parsed.requests
        : INITIAL_SEED.requests,
      settings: parsed.settings
        ? { ...INITIAL_SEED.settings, ...parsed.settings }
        : INITIAL_SEED.settings,
      projects: Array.isArray(parsed.projects)
        ? parsed.projects
        : INITIAL_SEED.projects,
    };
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      STORE_PATH,
      JSON.stringify(INITIAL_SEED, null, 2),
      "utf8"
    );
    return structuredClone(INITIAL_SEED);
  }
}

async function writeStoreFile(snapshot: StoreSnapshot): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(snapshot, null, 2), "utf8");
  await fs.rename(tmpPath, STORE_PATH);
}

function runSerialized<T>(fn: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(fn, fn);
  writeQueue = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

export async function localListServices(options?: {
  onlyActive?: boolean;
}): Promise<ServiceItem[]> {
  const store = await ensureStoreFile();
  const filtered = options?.onlyActive
    ? store.services.filter((s) => s.isActive)
    : store.services;
  return [...filtered].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function localCreateService(
  input: Omit<ServiceItem, "id" | "createdAt" | "updatedAt">
): Promise<ServiceItem> {
  return runSerialized(async () => {
    const store = await ensureStoreFile();
    const now = new Date().toISOString();
    const item: ServiceItem = {
      ...input,
      id: `srv-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: now,
      updatedAt: now,
    };
    store.services.push(item);
    await writeStoreFile(store);
    return item;
  });
}

export async function localUpdateService(
  id: string,
  patch: Partial<Omit<ServiceItem, "id" | "createdAt">>
): Promise<ServiceItem | null> {
  return runSerialized(async () => {
    const store = await ensureStoreFile();
    const idx = store.services.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    const updated: ServiceItem = {
      ...store.services[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    store.services[idx] = updated;
    await writeStoreFile(store);
    return updated;
  });
}

export async function localDeleteService(id: string): Promise<boolean> {
  return runSerialized(async () => {
    const store = await ensureStoreFile();
    const before = store.services.length;
    store.services = store.services.filter((s) => s.id !== id);
    if (store.services.length === before) return false;
    await writeStoreFile(store);
    return true;
  });
}

export async function localListRequests(): Promise<QuoteRequest[]> {
  const store = await ensureStoreFile();
  return [...store.requests].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function localCreateRequest(
  input: Omit<
    QuoteRequest,
    "id" | "referenceCode" | "status" | "createdAt" | "updatedAt"
  >
): Promise<QuoteRequest> {
  return runSerialized(async () => {
    const store = await ensureStoreFile();
    const now = new Date().toISOString();
    const seq = 1043 + store.requests.length;
    const item: QuoteRequest = {
      ...input,
      id: `req-${crypto.randomUUID().slice(0, 8)}`,
      referenceCode: `ITQ-${seq}`,
      status: "جديد",
      notes: input.notes ?? "",
      createdAt: now,
      updatedAt: now,
    };
    store.requests.unshift(item);
    await writeStoreFile(store);
    return item;
  });
}

export async function localUpdateRequest(
  id: string,
  patch: Partial<Pick<QuoteRequest, "status" | "notes">>
): Promise<QuoteRequest | null> {
  return runSerialized(async () => {
    const store = await ensureStoreFile();
    const idx = store.requests.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    const updated: QuoteRequest = {
      ...store.requests[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    store.requests[idx] = updated;
    await writeStoreFile(store);
    return updated;
  });
}

export async function localDeleteRequest(id: string): Promise<boolean> {
  return runSerialized(async () => {
    const store = await ensureStoreFile();
    const before = store.requests.length;
    store.requests = store.requests.filter((r) => r.id !== id);
    if (store.requests.length === before) return false;
    await writeStoreFile(store);
    return true;
  });
}

export async function localGetSettings(): Promise<SiteSettings> {
  const store = await ensureStoreFile();
  return store.settings;
}

export async function localUpdateSettings(
  patch: Omit<SiteSettings, "updatedAt">
): Promise<SiteSettings> {
  return runSerialized(async () => {
    const store = await ensureStoreFile();
    const updated: SiteSettings = {
      ...store.settings,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    store.settings = updated;
    await writeStoreFile(store);
    return updated;
  });
}

export async function localListProjects(): Promise<ShowcaseProject[]> {
  const store = await ensureStoreFile();
  return store.projects;
}
