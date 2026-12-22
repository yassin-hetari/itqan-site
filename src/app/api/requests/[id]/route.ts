import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { deleteRequest, updateRequest } from "@/lib/data";
import { updateRequestSchema } from "@/lib/validation";
import type { RequestStatus } from "@/lib/data/types";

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
    const parsed = updateRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "بيانات غير صحيحة" },
        { status: 400 }
      );
    }

    const updated = await updateRequest(
      id,
      {
        ...(parsed.data.status
          ? { status: parsed.data.status as RequestStatus }
          : {}),
        ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
      },
      session.accessToken
    );

    if (!updated) {
      return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
    }

    revalidatePath("/admin");
    revalidatePath("/admin/requests");
    return NextResponse.json({ item: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر تحديث الطلب" },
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
    const ok = await deleteRequest(id, session.accessToken);
    if (!ok) {
      return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
    }
    revalidatePath("/admin");
    revalidatePath("/admin/requests");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر حذف الطلب" },
      { status: 500 }
    );
  }
}
