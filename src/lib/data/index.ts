import { isSupabaseConfigured } from "../supabase";
import { INITIAL_SEED } from "./seed";
import {
  supabaseCreateRequest,
  supabaseCreateService,
  supabaseDeleteRequest,
  supabaseDeleteService,
  supabaseGetSettings,
  supabaseListProjects,
  supabaseListRequests,
  supabaseListServices,
  supabaseUpdateRequest,
  supabaseUpdateService,
  supabaseUpdateSettings,
} from "./supabase";
import type {
  QuoteRequest,
  ServiceItem,
  ShowcaseProject,
  SiteSettings,
} from "./types";

export type DataProviderName = "supabase" | "unconfigured";

export function getActiveDataProvider(): DataProviderName {
  return isSupabaseConfigured() ? "supabase" : "unconfigured";
}

export async function listServices(options?: {
  onlyActive?: boolean;
  accessToken?: string;
}): Promise<ServiceItem[]> {
  if (!isSupabaseConfigured()) {
    return options?.onlyActive
      ? INITIAL_SEED.services.filter((s) => s.isActive)
      : INITIAL_SEED.services;
  }
  return supabaseListServices(options);
}

export async function createService(
  input: Omit<ServiceItem, "id" | "createdAt" | "updatedAt">,
  accessToken?: string
): Promise<ServiceItem> {
  return supabaseCreateService(input, accessToken);
}

export async function updateService(
  id: string,
  patch: Partial<Omit<ServiceItem, "id" | "createdAt">>,
  accessToken?: string
): Promise<ServiceItem | null> {
  return supabaseUpdateService(id, patch, accessToken);
}

export async function deleteService(
  id: string,
  accessToken?: string
): Promise<boolean> {
  return supabaseDeleteService(id, accessToken);
}

export async function listRequests(
  accessToken?: string
): Promise<QuoteRequest[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }
  return supabaseListRequests(accessToken);
}

export async function createRequest(
  input: Omit<
    QuoteRequest,
    "id" | "referenceCode" | "status" | "createdAt" | "updatedAt"
  >
): Promise<QuoteRequest> {
  return supabaseCreateRequest(input);
}

export async function updateRequest(
  id: string,
  patch: Partial<Pick<QuoteRequest, "status" | "notes">>,
  accessToken?: string
): Promise<QuoteRequest | null> {
  return supabaseUpdateRequest(id, patch, accessToken);
}

export async function deleteRequest(
  id: string,
  accessToken?: string
): Promise<boolean> {
  return supabaseDeleteRequest(id, accessToken);
}

export async function getSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) {
    return INITIAL_SEED.settings;
  }
  return supabaseGetSettings();
}

export async function updateSettings(
  patch: Omit<SiteSettings, "updatedAt">,
  accessToken?: string
): Promise<SiteSettings> {
  return supabaseUpdateSettings(patch, accessToken);
}

export async function listProjects(): Promise<ShowcaseProject[]> {
  if (!isSupabaseConfigured()) {
    return INITIAL_SEED.projects;
  }
  return supabaseListProjects();
}
