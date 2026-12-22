import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { createRequest, listRequests } from "@/lib/data";
import { createRequestSchema } from "@/lib/validation";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  try {
    const items = await listRequests(session.accessToken);
    return NextResponse.json({ items });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر تحميل الطلبات" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "يرجى مراجعة بيانات الطلب",
        },
        { status: 400 }
      );
    }

    const item = await createRequest({
      name: parsed.data.name,
      phone: parsed.data.phone,
      serviceId: parsed.data.serviceId,
      serviceTitle: parsed.data.serviceTitle,
      city: parsed.data.city,
      areaOrDetails: parsed.data.areaOrDetails ?? "",
      notes: "",
    });

    revalidatePath("/admin");
    revalidatePath("/admin/requests");
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "تعذر إرسال الطلب حالياً، يرجى التواصل عبر الواتساب",
      },
      { status: 500 }
    );
  }
}
