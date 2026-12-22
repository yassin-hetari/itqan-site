-- =====================================================================
-- إتقان لخدمات المنازل (السعودية) — Complete Final Supabase SQL Script
-- Paste ONCE into Supabase Dashboard -> SQL Editor -> Run
-- Safe to re-run (idempotent)
-- Includes:
--   1. Tables: services, quote_requests, site_settings, showcase_projects
--   2. Public Storage bucket: service-images + Storage RLS policies
--   3. Row Level Security (RLS) policies on all tables
--   4. Supabase Realtime enabled on public.quote_requests
--   5. Saudi seed data (+967779247441 / 967779247441 / الرياض والمناطق المجاورة / ر.س)
-- =====================================================================

-- 1. Helper trigger to keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Tables
create table if not exists public.services (
  id text primary key,
  title text not null,
  category text not null check (category in ('سباكة', 'تشطيبات', 'ترميمات', 'بلاط', 'بوية')),
  description text not null,
  price_note text not null,
  image_url text not null,
  icon_name text not null default 'Wrench',
  is_active boolean not null default true,
  sort_order integer not null default 10,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_services_updated_at on public.services;
create trigger trg_services_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

create table if not exists public.quote_requests (
  id text primary key,
  reference_code text not null unique,
  name text not null,
  phone text not null,
  service_id text,
  service_title text not null,
  city text not null,
  area_or_details text not null default '',
  status text not null default 'جديد' check (status in ('جديد', 'تم التواصل', 'قيد المعاينة', 'مكتمل', 'ملغي')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_quote_requests_updated_at on public.quote_requests;
create trigger trg_quote_requests_updated_at
  before update on public.quote_requests
  for each row execute function public.set_updated_at();

create table if not exists public.site_settings (
  id text primary key default 'site' check (id = 'site'),
  business_name text not null,
  tagline text not null,
  phone text not null,
  whatsapp text not null,
  city text not null,
  working_hours text not null,
  address text not null default '',
  email text not null default '',
  default_whatsapp_message text not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

create table if not exists public.showcase_projects (
  id text primary key,
  title text not null,
  category text not null check (category in ('سباكة', 'تشطيبات', 'ترميمات', 'بلاط', 'بوية')),
  summary text not null,
  scope_tags text[] not null default '{}',
  duration text not null,
  area text not null,
  before_label text not null default 'مرحلة التنفيذ',
  after_label text not null default 'بعد التسليم',
  before_image_url text not null,
  after_image_url text not null,
  sort_order integer not null default 1
);

-- 3. Row Level Security (RLS) & Table Grants
-- Newer Supabase projects require explicit GRANT privileges alongside RLS policies.
grant usage on schema public to anon, authenticated;

grant select on table public.services to anon;
grant select on table public.site_settings to anon;
grant select on table public.showcase_projects to anon;
grant insert on table public.quote_requests to anon;

grant select, insert, update, delete on table public.services to authenticated;
grant select, insert, update, delete on table public.quote_requests to authenticated;
grant select, insert, update, delete on table public.site_settings to authenticated;
grant select, insert, update, delete on table public.showcase_projects to authenticated;

alter table public.services enable row level security;
alter table public.quote_requests enable row level security;
alter table public.site_settings enable row level security;
alter table public.showcase_projects enable row level security;

-- services policies
drop policy if exists "Public can read active services" on public.services;
create policy "Public can read active services"
  on public.services for select
  to anon
  using (is_active = true);

drop policy if exists "Admin can read all services" on public.services;
create policy "Admin can read all services"
  on public.services for select
  to authenticated
  using (true);

drop policy if exists "Admin can insert services" on public.services;
create policy "Admin can insert services"
  on public.services for insert
  to authenticated
  with check (true);

drop policy if exists "Admin can update services" on public.services;
create policy "Admin can update services"
  on public.services for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admin can delete services" on public.services;
create policy "Admin can delete services"
  on public.services for delete
  to authenticated
  using (true);

-- quote_requests policies
drop policy if exists "Public can submit quote requests" on public.quote_requests;
create policy "Public can submit quote requests"
  on public.quote_requests for insert
  to anon, authenticated
  with check (
    length(trim(name)) >= 2
    and length(trim(phone)) >= 7
    and length(trim(service_title)) >= 2
    and length(trim(city)) >= 2
    and status = 'جديد'
  );

drop policy if exists "Admin can read quote requests" on public.quote_requests;
create policy "Admin can read quote requests"
  on public.quote_requests for select
  to authenticated
  using (true);

drop policy if exists "Admin can update quote requests" on public.quote_requests;
create policy "Admin can update quote requests"
  on public.quote_requests for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admin can delete quote requests" on public.quote_requests;
create policy "Admin can delete quote requests"
  on public.quote_requests for delete
  to authenticated
  using (true);

-- site_settings policies
drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can insert site settings" on public.site_settings;
create policy "Admin can insert site settings"
  on public.site_settings for insert
  to authenticated
  with check (id = 'site');

drop policy if exists "Admin can update site settings" on public.site_settings;
create policy "Admin can update site settings"
  on public.site_settings for update
  to authenticated
  using (id = 'site')
  with check (id = 'site');

-- showcase_projects policies
drop policy if exists "Public can read showcase projects" on public.showcase_projects;
create policy "Public can read showcase projects"
  on public.showcase_projects for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can manage showcase projects" on public.showcase_projects;
create policy "Admin can manage showcase projects"
  on public.showcase_projects for all
  to authenticated
  using (true)
  with check (true);

-- 4. Enable Supabase Realtime on quote_requests (live alerts in /admin)
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'quote_requests'
  ) then
    alter publication supabase_realtime add table public.quote_requests;
  end if;
end $$;

-- 5. Public Supabase Storage Bucket: service-images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'service-images',
  'service-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Public can view service images" on storage.objects;
create policy "Public can view service images"
  on storage.objects for select
  to public
  using (bucket_id = 'service-images');

drop policy if exists "Admin can upload service images" on storage.objects;
create policy "Admin can upload service images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'service-images');

drop policy if exists "Admin can update service images" on storage.objects;
create policy "Admin can update service images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'service-images')
  with check (bucket_id = 'service-images');

drop policy if exists "Admin can delete service images" on storage.objects;
create policy "Admin can delete service images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'service-images');

-- 6. Initial Saudi Seed Data
insert into public.site_settings (
  id,
  business_name,
  tagline,
  phone,
  whatsapp,
  city,
  working_hours,
  address,
  email,
  default_whatsapp_message
)
values (
  'site',
  'إتقان لخدمات المنازل',
  'فريق خبرة في الرياض والمناطق المجاورة لجميع أعمال السباكة والتشطيبات والترميمات والبلاط والبوية — شغل نظيف ومرتب، أسعار مناسبة، التزام بالمواعيد، ومعاينة مجانية.',
  '+967779247441',
  '967779247441',
  'الرياض والمناطق المجاورة',
  'يومياً من 8:00 صباحاً حتى 10:00 مساءً',
  'خدمة سريعة في جميع أحياء الرياض',
  'info@itqan-sa.example',
  'السلام عليكم ورحمة الله، حاب أستفسر وأطلب معاينة مجانية لشغل بالمنزل.'
)
on conflict (id) do update set
  phone = excluded.phone,
  whatsapp = excluded.whatsapp,
  city = excluded.city,
  tagline = excluded.tagline,
  default_whatsapp_message = excluded.default_whatsapp_message;

-- 5 Core Services Seed (سباكة، تشطيبات، ترميمات، بلاط، بوية)
insert into public.services (
  id, title, category, description, price_note, image_url, icon_name, is_active, sort_order
)
values
  (
    'srv-plumbing-foundation',
    'تأسيس وتشطيب السباكة',
    'سباكة',
    'نأسس لك شبكة المياه والصرف بمواسير حرارية أصلية مع اختبار ضغط قبل التغطية، وتركيب خلاطات دفن وأدوات صحية بميزان دقيق بدون أي تهريب.',
    'معاينة مجانية • أسعار واضحة تبدأ من 150 ر.س',
    '/images/service-plumbing.jpg',
    'Droplets',
    true,
    1
  ),
  (
    'srv-finishing-full',
    'تشطيب فلل وشقق تسليم مفتاح',
    'تشطيبات',
    'نستلم شقتك أو فلتك ونخلص جميع البنود من الجبس والإضاءة المخفية والأرضيات والتكسيات بتسلسل مرتب وإشراف مستمر حتى التسليم.',
    'تسعير مرن بالمتر المربع (ر.س) بعد المعاينة',
    '/images/service-finishing.jpg',
    'Home',
    true,
    2
  ),
  (
    'srv-renovation-full',
    'ترميم وتجديد المنازل والشقق',
    'ترميمات',
    'نرجع لك البيت كأنه جديد — تعديل توزيع الغرف، تجديد اللياسة والأرضيات، وتحديث السباكة والدهان بخطة واضحة وبدون فوضى.',
    'معاينة مجانية وتقرير تكلفة مكتوب بالريال السعودي',
    '/images/service-renovation.jpg',
    'Hammer',
    true,
    3
  ),
  (
    'srv-tiling-porcelain',
    'تركيب البورسلين والسيراميك بالليزر',
    'بلاط',
    'تركيب البلاط كبير المقاس بكلبسات التوزين والليزر عشان تطلع الفواصل متساوية والأرضية مستوية تماماً، مع ترويب نظيف ومتين.',
    'شغل يد أو شامل المواد • يبدأ من 35 ر.س / م²',
    '/images/service-tiling.jpg',
    'LayoutGrid',
    true,
    4
  ),
  (
    'srv-painting-interior',
    'دهانات داخلية وبوية ديكورية',
    'بوية',
    'نحمي الأرضيات والأثاث قبل الشغل، ونأسس الجدران بمعجون وصنفرة ناعمة مع دهانات مطفية وديكورية أصلية سهلة التنظيف.',
    'تسعير واضح للمتر • يبدأ من 18 ر.س / م²',
    '/images/service-painting.jpg',
    'PaintRoller',
    true,
    5
  )
on conflict (id) do update set
  description = excluded.description,
  price_note = excluded.price_note;

-- Before & After Showcase Projects
insert into public.showcase_projects (
  id, title, category, summary, scope_tags, duration, area, before_label, after_label, before_image_url, after_image_url, sort_order
)
values
  (
    'proj-living-room',
    'ترميم وتشطيب صالة ومجلس في حي النرجس',
    'تشطيبات',
    'معالجة الجدران والأسقف، تنفيذ جبس بورد بإضاءة دافئة مخفية، تركيب بورسلين بيج كبير المقاس بالليزر، ودهان ديكوري مطفي ناعم.',
    array['ترميمات', 'تشطيبات', 'بلاط', 'بوية'],
    '20 يوم عمل',
    '72 م²',
    'مرحلة الترميم',
    'بعد التسليم',
    '/images/service-crack-repair.jpg',
    '/images/ba-living-after.jpg',
    1
  ),
  (
    'proj-master-bath',
    'تجديد حمام رئيسي — سباكة وبورسلين فاخر',
    'سباكة',
    'إعادة تأسيس شبكة السباكة والعزل المائي بالكامل، ضبط ميول الصرف وتركيب بورسلين كبير المقاس مع خلاطات دفن ومغسلة رخام عصرية.',
    array['سباكة', 'بلاط', 'تشطيبات'],
    '9 أيام عمل',
    '10 م²',
    'أثناء التركيب',
    'بعد التسليم',
    '/images/service-tiling.jpg',
    '/images/ba-bath-after.jpg',
    2
  ),
  (
    'proj-full-apt',
    'تأهيل وتشطيب شقة سكنية في حي الياسمين',
    'ترميمات',
    'من مرحلة التخطيط والترميم حتى تسليم المفتاح: توزيع الإضاءة المخفية، تكسيات داكنة أنيقة، أرضيات فاخرة، وبوية داخلية متناسقة.',
    array['ترميمات', 'تشطيبات', 'بوية'],
    '40 يوم عمل',
    '160 م²',
    'مرحلة التخطيط',
    'بعد التسليم',
    '/images/service-renovation.jpg',
    '/images/hero-interior.jpg',
    3
  )
on conflict (id) do nothing;
