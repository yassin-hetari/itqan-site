import crypto from "node:crypto";
import { createSupabaseClient } from "../supabase";
import { INITIAL_SEED } from "./seed";
import type {
  QuoteRequest,
  RequestStatus,
  ServiceCategory,
  ServiceItem,
  ShowcaseProject,
  SiteSettings,
} from "./types";

interface ServiceRow {
  id: string;
  title: string;
  category: string;
  description: string;
  price_note: string;
  image_url: string;
  icon_name: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface QuoteRequestRow {
  id: string;
  reference_code: string;
  name: string;
  phone: string;
  service_id: string | null;
  service_title: string;
  city: string;
  area_or_details: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface SiteSettingsRow {
  id: string;
  business_name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  city: string;
  working_hours: string;
  address: string | null;
  email: string | null;
  default_whatsapp_message: string;
  updated_at: string;
}

interface ShowcaseProjectRow {
  id: string;
  title: string;
  category: string;
  summary: string;
  scope_tags: string[] | null;
  duration: string;
  area: string;
  before_label: string;
  after_label: string;
  before_image_url: string;
  after_image_url: string;
  sort_order: number;
}

function mapService(row: ServiceRow): ServiceItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category as ServiceCategory,
    description: row.description,
    priceNote: row.price_note,
    imageUrl: row.image_url,
    iconName: row.icon_name,
    isActive: row.is_active,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapRequest(row: QuoteRequestRow): QuoteRequest {
  return {
    id: row.id,
    referenceCode: row.reference_code,
    name: row.name,
    phone: row.phone,
    serviceId: row.service_id ?? undefined,
    serviceTitle: row.service_title,
    city: row.city,
    areaOrDetails: row.area_or_details ?? "",
    status: row.status as RequestStatus,
    notes: row.notes ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSettings(row: SiteSettingsRow): SiteSettings {
  return {
    businessName: row.business_name,
    tagline: row.tagline,
    phone: row.phone,
    whatsapp: row.whatsapp,
    city: row.city,
    workingHours: row.working_hours,
    address: row.address ?? "",
    email: row.email ?? "",
    defaultWhatsappMessage: row.default_whatsapp_message,
    updatedAt: row.updated_at,
  };
}

function mapProject(row: ShowcaseProjectRow): ShowcaseProject {
  return {
    id: row.id,
    title: row.title,
    category: row.category as ServiceCategory,
    summary: row.summary,
    scopeTags: Array.isArray(row.scope_tags) ? row.scope_tags : [],
    duration: row.duration,
    area: row.area,
    beforeLabel: row.before_label,
    afterLabel: row.after_label,
    beforeImageUrl: row.before_image_url,
    afterImageUrl: row.after_image_url,
  };
}

export async function supabaseListServices(options?: {
  onlyActive?: boolean;
  accessToken?: string;
}): Promise<ServiceItem[]> {
  const supabase = createSupabaseClient(options?.accessToken);
  let query = supabase
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (options?.onlyActive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Supabase services read error: ${error.message}`);
  }
  return ((data ?? []) as ServiceRow[]).map(mapService);
}

export async function supabaseCreateService(
  input: Omit<ServiceItem, "id" | "createdAt" | "updatedAt">,
  accessToken?: string
): Promise<ServiceItem> {
  const supabase = createSupabaseClient(accessToken);
  const id = `srv-${crypto.randomUUID().slice(0, 8)}`;
  const { data, error } = await supabase
    .from("services")
    .insert({
      id,
      title: input.title,
      category: input.category,
      description: input.description,
      price_note: input.priceNote,
      image_url: input.imageUrl,
      icon_name: input.iconName,
      is_active: input.isActive,
      sort_order: input.sortOrder,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Supabase services insert error: ${error?.message ?? "Unknown error"}`);
  }
  return mapService(data as ServiceRow);
}

export async function supabaseUpdateService(
  id: string,
  patch: Partial<Omit<ServiceItem, "id" | "createdAt">>,
  accessToken?: string
): Promise<ServiceItem | null> {
  const supabase = createSupabaseClient(accessToken);
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (patch.title !== undefined) payload.title = patch.title;
  if (patch.category !== undefined) payload.category = patch.category;
  if (patch.description !== undefined) payload.description = patch.description;
  if (patch.priceNote !== undefined) payload.price_note = patch.priceNote;
  if (patch.imageUrl !== undefined) payload.image_url = patch.imageUrl;
  if (patch.iconName !== undefined) payload.icon_name = patch.iconName;
  if (patch.isActive !== undefined) payload.is_active = patch.isActive;
  if (patch.sortOrder !== undefined) payload.sort_order = patch.sortOrder;

  const { data, error } = await supabase
    .from("services")
    .update(payload)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    throw new Error(`Supabase services update error: ${error.message}`);
  }
  return data ? mapService(data as ServiceRow) : null;
}

export async function supabaseDeleteService(
  id: string,
  accessToken?: string
): Promise<boolean> {
  const supabase = createSupabaseClient(accessToken);
  const { error, count } = await supabase
    .from("services")
    .delete({ count: "exact" })
    .eq("id", id);

  if (error) {
    throw new Error(`Supabase services delete error: ${error.message}`);
  }
  return (count ?? 0) > 0;
}

export async function supabaseListRequests(
  accessToken?: string
): Promise<QuoteRequest[]> {
  const supabase = createSupabaseClient(accessToken);
  const { data, error } = await supabase
    .from("quote_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Supabase quote_requests read error: ${error.message}`);
  }
  return ((data ?? []) as QuoteRequestRow[]).map(mapRequest);
}

export async function supabaseCreateRequest(
  input: Omit<
    QuoteRequest,
    "id" | "referenceCode" | "status" | "createdAt" | "updatedAt"
  >
): Promise<QuoteRequest> {
  const supabase = createSupabaseClient();
  const id = `req-${crypto.randomUUID().slice(0, 8)}`;
  const referenceCode = `ITQ-${Math.floor(1000 + Math.random() * 9000)}`;

  // Insert without .select() so anonymous visitors do not need SELECT permission
  // on quote_requests under strict Row Level Security.
  const now = new Date().toISOString();
  const { error } = await supabase.from("quote_requests").insert({
    id,
    reference_code: referenceCode,
    name: input.name,
    phone: input.phone,
    service_id: input.serviceId ?? null,
    service_title: input.serviceTitle,
    city: input.city,
    area_or_details: input.areaOrDetails ?? "",
    status: "جديد",
    notes: input.notes ?? "",
  });

  if (error) {
    throw new Error(`Supabase quote_requests insert error: ${error.message}`);
  }

  return {
    id,
    referenceCode,
    name: input.name,
    phone: input.phone,
    serviceId: input.serviceId,
    serviceTitle: input.serviceTitle,
    city: input.city,
    areaOrDetails: input.areaOrDetails ?? "",
    status: "جديد",
    notes: input.notes ?? "",
    createdAt: now,
    updatedAt: now,
  };
}

export async function supabaseUpdateRequest(
  id: string,
  patch: Partial<Pick<QuoteRequest, "status" | "notes">>,
  accessToken?: string
): Promise<QuoteRequest | null> {
  const supabase = createSupabaseClient(accessToken);
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (patch.status !== undefined) payload.status = patch.status;
  if (patch.notes !== undefined) payload.notes = patch.notes;

  const { data, error } = await supabase
    .from("quote_requests")
    .update(payload)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    throw new Error(`Supabase quote_requests update error: ${error.message}`);
  }
  return data ? mapRequest(data as QuoteRequestRow) : null;
}

export async function supabaseDeleteRequest(
  id: string,
  accessToken?: string
): Promise<boolean> {
  const supabase = createSupabaseClient(accessToken);
  const { error, count } = await supabase
    .from("quote_requests")
    .delete({ count: "exact" })
    .eq("id", id);

  if (error) {
    throw new Error(`Supabase quote_requests delete error: ${error.message}`);
  }
  return (count ?? 0) > 0;
}

export async function supabaseGetSettings(): Promise<SiteSettings> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", "site")
    .maybeSingle();

  if (error) {
    throw new Error(`Supabase site_settings read error: ${error.message}`);
  }
  if (!data) {
    return INITIAL_SEED.settings;
  }
  return mapSettings(data as SiteSettingsRow);
}

export async function supabaseUpdateSettings(
  patch: Omit<SiteSettings, "updatedAt">,
  accessToken?: string
): Promise<SiteSettings> {
  const supabase = createSupabaseClient(accessToken);
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("site_settings")
    .upsert(
      {
        id: "site",
        business_name: patch.businessName,
        tagline: patch.tagline,
        phone: patch.phone,
        whatsapp: patch.whatsapp,
        city: patch.city,
        working_hours: patch.workingHours,
        address: patch.address ?? "",
        email: patch.email ?? "",
        default_whatsapp_message: patch.defaultWhatsappMessage,
        updated_at: now,
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Supabase site_settings upsert error: ${error?.message ?? "Unknown error"}`);
  }
  return mapSettings(data as SiteSettingsRow);
}

export async function supabaseListProjects(): Promise<ShowcaseProject[]> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("showcase_projects")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Supabase showcase_projects read error: ${error.message}`);
  }
  if (!data || data.length === 0) {
    return INITIAL_SEED.projects;
  }
  return (data as ShowcaseProjectRow[]).map(mapProject);
}
