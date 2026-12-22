# إتقان للتشطيبات والترميمات (Next.js + Supabase)

موقع إلكتروني فاخر ومتكامل باللغة العربية الكاملة (`dir="rtl"`, `lang="ar"`) باستخدام خط **Cairo** فقط، مربوط بالكامل مع **Supabase** (Database + Auth + Storage) ليعمل 100% أونلاين عند النشر على **Vercel**.

## خطوات التفعيل على Supabase و Vercel

1. افتح **Supabase Dashboard → SQL Editor** والصق محتوى الملف [`supabase/schema.sql`](supabase/schema.sql) ثم اضغط **Run**.
   - ينشئ الجداول: `services`، `quote_requests`، `site_settings`، `showcase_projects`.
   - ينشئ Bucket التخزين العام: `service-images`.
   - يفعّل سياسات الأمان **RLS** ويدرج البيانات الأولية للخدمات الخمس الأساسية.
2. افتح **Supabase Dashboard → Authentication → Users** وأنشئ حساب المدير (البريد الإلكتروني وكلمة المرور) مع تفعيل **Auto Confirm User**.
3. انسخ **Publishable / Anon Key** من **Supabase Dashboard → Project Settings → API Keys** وضعه في `.env.local` محلياً وفي **Environment Variables** على **Vercel**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://arazvgfgfhttjrxidmwu.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_KEY
   ```
4. شغّل محلياً أو انشر على Vercel:
   ```bash
   npm install
   npm run build
   npm run dev
   ```
