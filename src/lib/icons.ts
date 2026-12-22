import {
  Wrench,
  Droplets,
  Pipette,
  Bath,
  Paintbrush,
  PaintRoller,
  Brush,
  Hammer,
  HardHat,
  Home,
  Building2,
  LayoutGrid,
  Grid3X3,
  Layers,
  Ruler,
  ShieldCheck,
  Sparkles,
  PenTool,
  DoorOpen,
  Lamp,
  Settings2,
  CheckCircle2,
  KeyRound,
  Construction,
  type LucideIcon,
} from "lucide-react";

export interface IconOption {
  name: string;
  label: string;
  group: string;
  Icon: LucideIcon;
}

export const ICON_REGISTRY: IconOption[] = [
  { name: "Droplets", label: "سباكة ومياه", group: "سباكة", Icon: Droplets },
  { name: "Wrench", label: "صيانة ومفاتيح", group: "سباكة", Icon: Wrench },
  { name: "Pipette", label: "كشف تسربات", group: "سباكة", Icon: Pipette },
  { name: "Bath", label: "حمامات", group: "سباكة", Icon: Bath },
  { name: "Home", label: "تشطيب منازل", group: "تشطيبات", Icon: Home },
  { name: "Building2", label: "مبانٍ وفلل", group: "تشطيبات", Icon: Building2 },
  { name: "Sparkles", label: "تشطيب فاخر", group: "تشطيبات", Icon: Sparkles },
  { name: "Lamp", label: "إضاءة وديكور", group: "تشطيبات", Icon: Lamp },
  { name: "KeyRound", label: "تسليم مفتاح", group: "تشطيبات", Icon: KeyRound },
  { name: "DoorOpen", label: "أبواب ومداخل", group: "تشطيبات", Icon: DoorOpen },
  { name: "Hammer", label: "ترميم وتكسير", group: "ترميمات", Icon: Hammer },
  { name: "HardHat", label: "إشراف هندسي", group: "ترميمات", Icon: HardHat },
  { name: "Construction", label: "أعمال تأهيل", group: "ترميمات", Icon: Construction },
  { name: "ShieldCheck", label: "عزل وحماية", group: "ترميمات", Icon: ShieldCheck },
  { name: "Settings2", label: "إصلاح فني", group: "ترميمات", Icon: Settings2 },
  { name: "LayoutGrid", label: "بلاط وسيراميك", group: "بلاط", Icon: LayoutGrid },
  { name: "Grid3X3", label: "بورسلين", group: "بلاط", Icon: Grid3X3 },
  { name: "Layers", label: "رخام وطبقات", group: "بلاط", Icon: Layers },
  { name: "Ruler", label: "مقاسات وليزر", group: "بلاط", Icon: Ruler },
  { name: "PaintRoller", label: "رول دهان", group: "بوية", Icon: PaintRoller },
  { name: "Paintbrush", label: "فرشاة بوية", group: "بوية", Icon: Paintbrush },
  { name: "Brush", label: "دهان ديكوري", group: "بوية", Icon: Brush },
  { name: "PenTool", label: "تفاصيل دقيقة", group: "بوية", Icon: PenTool },
  { name: "CheckCircle2", label: "جودة وضمان", group: "عام", Icon: CheckCircle2 },
];

const ICON_MAP = new Map<string, LucideIcon>(
  ICON_REGISTRY.map((entry) => [entry.name, entry.Icon])
);

export function getLucideIcon(name: string): LucideIcon {
  return ICON_MAP.get(name) ?? Wrench;
}
