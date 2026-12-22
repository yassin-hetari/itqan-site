import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  type Firestore,
} from "firebase/firestore";
import { INITIAL_SEED } from "./seed";
import type {
  QuoteRequest,
  ServiceItem,
  ShowcaseProject,
  SiteSettings,
} from "./types";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

let cachedApp: FirebaseApp | null = null;
let cachedDb: Firestore | null = null;

export function getFirebaseDb(): Firestore {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase environment variables are not configured.");
  }
  if (!cachedApp) {
    cachedApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  }
  if (!cachedDb) {
    cachedDb = getFirestore(cachedApp);
  }
  return cachedDb;
}

export async function firebaseListServices(options?: {
  onlyActive?: boolean;
}): Promise<ServiceItem[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(
    query(collection(db, "services"), orderBy("sortOrder", "asc"))
  );
  if (snap.empty) {
    return options?.onlyActive
      ? INITIAL_SEED.services.filter((s) => s.isActive)
      : INITIAL_SEED.services;
  }
  const items = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<ServiceItem, "id">),
  }));
  return options?.onlyActive ? items.filter((s) => s.isActive) : items;
}

export async function firebaseCreateService(
  input: Omit<ServiceItem, "id" | "createdAt" | "updatedAt">
): Promise<ServiceItem> {
  const db = getFirebaseDb();
  const ref = doc(collection(db, "services"));
  const now = new Date().toISOString();
  const item: ServiceItem = {
    ...input,
    id: ref.id,
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(ref, item);
  return item;
}

export async function firebaseUpdateService(
  id: string,
  patch: Partial<Omit<ServiceItem, "id" | "createdAt">>
): Promise<ServiceItem | null> {
  const db = getFirebaseDb();
  const ref = doc(db, "services", id);
  const existing = await getDoc(ref);
  if (!existing.exists()) return null;
  const updated = {
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  await updateDoc(ref, updated);
  return {
    id,
    ...(existing.data() as Omit<ServiceItem, "id">),
    ...updated,
  };
}

export async function firebaseDeleteService(id: string): Promise<boolean> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, "services", id));
  return true;
}

export async function firebaseListRequests(): Promise<QuoteRequest[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(
    query(collection(db, "requests"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<QuoteRequest, "id">),
  }));
}

export async function firebaseCreateRequest(
  input: Omit<
    QuoteRequest,
    "id" | "referenceCode" | "status" | "createdAt" | "updatedAt"
  >
): Promise<QuoteRequest> {
  const db = getFirebaseDb();
  const ref = doc(collection(db, "requests"));
  const now = new Date().toISOString();
  const code = `ITQ-${Math.floor(1000 + Math.random() * 9000)}`;
  const item: QuoteRequest = {
    ...input,
    id: ref.id,
    referenceCode: code,
    status: "جديد",
    notes: input.notes ?? "",
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(ref, item);
  return item;
}

export async function firebaseUpdateRequest(
  id: string,
  patch: Partial<Pick<QuoteRequest, "status" | "notes">>
): Promise<QuoteRequest | null> {
  const db = getFirebaseDb();
  const ref = doc(db, "requests", id);
  const existing = await getDoc(ref);
  if (!existing.exists()) return null;
  const updated = {
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  await updateDoc(ref, updated);
  return {
    id,
    ...(existing.data() as Omit<QuoteRequest, "id">),
    ...updated,
  };
}

export async function firebaseDeleteRequest(id: string): Promise<boolean> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, "requests", id));
  return true;
}

export async function firebaseGetSettings(): Promise<SiteSettings> {
  const db = getFirebaseDb();
  const snap = await getDoc(doc(db, "settings", "site"));
  if (!snap.exists()) {
    return INITIAL_SEED.settings;
  }
  return {
    ...INITIAL_SEED.settings,
    ...(snap.data() as Partial<SiteSettings>),
  };
}

export async function firebaseUpdateSettings(
  patch: Omit<SiteSettings, "updatedAt">
): Promise<SiteSettings> {
  const db = getFirebaseDb();
  const updated: SiteSettings = {
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  await setDoc(doc(db, "settings", "site"), updated, { merge: true });
  return updated;
}

export async function firebaseListProjects(): Promise<ShowcaseProject[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(collection(db, "projects"));
  if (snap.empty) return INITIAL_SEED.projects;
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<ShowcaseProject, "id">),
  }));
}
