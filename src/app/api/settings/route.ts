import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { getSettings, updateSettings } from "@/lib/data";
import { settingsSchema } from "@/lib/validation";

export async function GET() {
  try {
    const settings = await getSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر تحميل الإعدادات" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "يرجى مراجعة البيانات المدخلة",
        },
        { status: 400 }
      );
    }

    const updated = await updateSettings(
      {
        businessName: parsed.data.businessName,
        tagline: parsed.data.tagline,
        phone: parsed.data.phone,
        whatsapp: parsed.data.whatsapp,
        city: parsed.data.city,
        workingHours: parsed.data.workingHours,
        address: parsed.data.address ?? "",
        email: parsed.data.email ?? "",
        defaultWhatsappMessage: parsed.data.defaultWhatsappMessage,
      },
      session.accessToken
    );

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/settings");
    return NextResponse.json({ settings: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر حفظ الإعدادات" },
      { status: 500 }
    );
  }
}
