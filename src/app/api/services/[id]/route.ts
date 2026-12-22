import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { deleteService, updateService } from "@/lib/data";
import { servicePatchSchema } from "@/lib/validation";
import type { ServiceCategory } from "@/lib/data/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = await req.json();
    const parsed = servicePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "بيانات غير صحيحة" },
        { status: 400 }
      );
    }

    const { category, ...rest } = parsed.data;
    const updated = await updateService(
      id,
      {
        ...rest,
        ...(category !== undefined
          ? { category: category as ServiceCategory }
          : {}),
      },
      session.accessToken
    );
    if (!updated) {
      return NextResponse.json({ error: "الخدمة غير موجودة" }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/services");
    return NextResponse.json({ item: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر تحديث الخدمة" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const ok = await deleteService(id, session.accessToken);
    if (!ok) {
      return NextResponse.json({ error: "الخدمة غير موجودة" }, { status: 404 });
    }
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/services");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر حذف الخدمة" },
      { status: 500 }
    );
  }
}
