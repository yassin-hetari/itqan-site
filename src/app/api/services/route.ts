import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { createService, listServices } from "@/lib/data";
import { serviceSchema } from "@/lib/validation";
import type { ServiceCategory } from "@/lib/data/types";

export async function GET(req: NextRequest) {
  try {
    const includeHidden = req.nextUrl.searchParams.get("all") === "1";
    if (includeHidden) {
      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
      }
      const items = await listServices({
        onlyActive: false,
        accessToken: session.accessToken,
      });
      return NextResponse.json({ items });
    }
    const items = await listServices({ onlyActive: true });
    return NextResponse.json({ items });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر تحميل الخدمات" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "بيانات الخدمة غير صحيحة",
        },
        { status: 400 }
      );
    }

    const item = await createService(
      {
        ...parsed.data,
        category: parsed.data.category as ServiceCategory,
      },
      session.accessToken
    );
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/services");
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر إضافة الخدمة" },
      { status: 500 }
    );
  }
}
