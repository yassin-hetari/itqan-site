export type ServiceCategory =
  | "سباكة"
  | "تشطيبات"
  | "ترميمات"
  | "بلاط"
  | "بوية";

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  "سباكة",
  "تشطيبات",
  "ترميمات",
  "بلاط",
  "بوية",
];

export type RequestStatus =
  | "جديد"
  | "تم التواصل"
  | "قيد المعاينة"
  | "مكتمل"
  | "ملغي";

export const REQUEST_STATUSES: RequestStatus[] = [
  "جديد",
  "تم التواصل",
  "قيد المعاينة",
  "مكتمل",
  "ملغي",
];

export interface ServiceItem {
  id: string;
  title: string;
  category: ServiceCategory;
  description: string;
  priceNote: string;
  imageUrl: string;
  iconName: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface QuoteRequest {
  id: string;
  referenceCode: string;
  name: string;
  phone: string;
  serviceId?: string;
  serviceTitle: string;
  city: string;
  areaOrDetails?: string;
  status: RequestStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  businessName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  city: string;
  workingHours: string;
  address?: string;
  email?: string;
  defaultWhatsappMessage: string;
  updatedAt: string;
}

export interface ShowcaseProject {
  id: string;
  title: string;
  category: ServiceCategory;
  summary: string;
  scopeTags: string[];
  duration: string;
  area: string;
  beforeLabel: string;
  afterLabel: string;
  beforeImageUrl: string;
  afterImageUrl: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: ServiceCategory;
  location: string;
  caption: string;
  imageUrl: string;
}

export interface ClientReview {
  id: string;
  name: string;
  district: string;
  service: ServiceCategory;
  rating: number;
  comment: string;
}

export interface StoreSnapshot {
  services: ServiceItem[];
  requests: QuoteRequest[];
  settings: SiteSettings;
  projects: ShowcaseProject[];
}
