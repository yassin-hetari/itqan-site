import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { getAdminSession } from "@/lib/auth";
import {
  createSupabaseClient,
  isSupabaseConfigured,
  SERVICE_IMAGES_BUCKET,
} from "@/lib/supabase";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "يرجى ضبط NEXT_PUBLIC_SUPABASE_ANON_KEY قبل رفع الصور إلى Supabase Storage.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "يرجى اختيار صورة صالحة" },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "الصيغ المسموحة هي JPG و PNG و WebP فقط" },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "حجم الصورة يجب ألا يتجاوز 5 ميجابايت" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = `services/${Date.now()}-${crypto
      .randomUUID()
      .slice(0, 8)}.${ext}`;

    const supabase = createSupabaseClient(session.accessToken);
    const { error: uploadError } = await supabase.storage
      .from(SERVICE_IMAGES_BUCKET)
      .upload(filename, buffer, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        {
          error: `تعذر رفع الصورة إلى Supabase Storage: ${uploadError.message}`,
        },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from(SERVICE_IMAGES_BUCKET)
      .getPublicUrl(filename);

    return NextResponse.json({
      url: publicUrlData.publicUrl,
      filename,
      bucket: SERVICE_IMAGES_BUCKET,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "تعذر رفع الصورة، يرجى المحاولة مرة أخرى",
      },
      { status: 500 }
    );
  }
}
