import { z } from "zod";
import { SERVICE_CATEGORIES, REQUEST_STATUSES } from "./data/types";

export const createRequestSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "يرجى إدخال الاسم الكامل (حرفين على الأقل)")
    .max(120, "الاسم طويل جداً"),
  phone: z
    .string()
    .trim()
    .min(7, "يرجى إدخال رقم جوال أو واتساب صحيح")
    .max(25, "رقم الهاتف غير صحيح"),
  serviceId: z.string().trim().optional(),
  serviceTitle: z
    .string()
    .trim()
    .min(2, "يرجى اختيار الخدمة المطلوبة")
    .max(140),
  city: z
    .string()
    .trim()
    .min(2, "يرجى إدخال المدينة أو الحي")
    .max(120),
  areaOrDetails: z.string().trim().max(1000).optional(),
});

export const updateRequestSchema = z.object({
  status: z.enum(REQUEST_STATUSES as [string, ...string[]]).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const serviceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "يرجى كتابة اسم الخدمة")
    .max(120, "اسم الخدمة طويل جداً"),
  category: z.enum(SERVICE_CATEGORIES as [string, ...string[]]),
  description: z
    .string()
    .trim()
    .min(10, "يرجى كتابة وصف واضح للخدمة")
    .max(400, "الوصف يجب ألا يتجاوز 400 حرف"),
  priceNote: z
    .string()
    .trim()
    .min(2, "يرجى إدخال ملاحظة التسعير")
    .max(120),
  imageUrl: z
    .string()
    .trim()
    .min(1, "يرجى اختيار أو رفع صورة للخدمة")
    .refine(
      (val) =>
        val.startsWith("/") ||
        val.startsWith("https://") ||
        val.startsWith("http://") ||
        val.startsWith("data:image/"),
      "رابط الصورة غير صالح"
    ),
  iconName: z.string().trim().min(1, "يرجى اختيار أيقونة").max(60),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(10),
});

export const servicePatchSchema = serviceSchema.partial();

export const settingsSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "يرجى إدخال اسم النشاط التجاري")
    .max(100),
  tagline: z.string().trim().min(5, "يرجى إدخال وصف مختصر").max(220),
  phone: z.string().trim().min(7, "يرجى إدخال رقم اتصال صحيح").max(25),
  whatsapp: z.string().trim().min(7, "يرجى إدخال رقم واتساب صحيح").max(25),
  city: z.string().trim().min(2, "يرجى إدخال المدينة أو نطاق الخدمة").max(120),
  workingHours: z.string().trim().min(2, "يرجى إدخال ساعات العمل").max(120),
  address: z.string().trim().max(220).optional(),
  email: z
    .string()
    .trim()
    .email("البريد الإلكتروني غير صحيح")
    .or(z.literal(""))
    .optional(),
  defaultWhatsappMessage: z.string().trim().min(5).max(300),
});
