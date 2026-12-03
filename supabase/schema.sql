-- Run this script in Supabase Dashboard -> SQL Editor

create extension if not exists pgcrypto;

-- 1. Projects table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  image_url text not null,
  alt text not null default '',
  tags text[] not null default '{}',
  description text not null,
  contain boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Experiences table
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  org text not null,
  period text,
  description text,
  highlights text[] not null default '{}',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Site settings table (single row for CV URL, etc.)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  cv_url text,
  cv_updated_at timestamptz
);

insert into public.site_settings (id, cv_url)
values (1, '/CV_Fahreza_Adam_Nuardiansyah.pdf')
on conflict (id) do nothing;

-- 4. Enable Row Level Security (RLS)
alter table public.projects enable row level security;
alter table public.experiences enable row level security;
alter table public.site_settings enable row level security;

-- Public read policies
drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
  on public.projects for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read experiences" on public.experiences;
create policy "Public can read experiences"
  on public.experiences for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read site_settings" on public.site_settings;
create policy "Public can read site_settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

-- Authenticated (admin) write policies
drop policy if exists "Authenticated can manage projects" on public.projects;
create policy "Authenticated can manage projects"
  on public.projects for all
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

drop policy if exists "Authenticated can manage experiences" on public.experiences;
create policy "Authenticated can manage experiences"
  on public.experiences for all
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

drop policy if exists "Authenticated can manage site_settings" on public.site_settings;
create policy "Authenticated can manage site_settings"
  on public.site_settings for all
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

-- 5. Storage bucket for CV PDF & project thumbnails
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view portfolio files" on storage.objects;
create policy "Public can view portfolio files"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio');

drop policy if exists "Authenticated can upload portfolio files" on storage.objects;
create policy "Authenticated can upload portfolio files"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio' and auth.uid() is not null);

drop policy if exists "Authenticated can update portfolio files" on storage.objects;
create policy "Authenticated can update portfolio files"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio' and auth.uid() is not null)
  with check (bucket_id = 'portfolio' and auth.uid() is not null);

drop policy if exists "Authenticated can delete portfolio files" on storage.objects;
create policy "Authenticated can delete portfolio files"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio' and auth.uid() is not null);

-- 6. Seed initial projects
insert into public.projects (slug, title, image_url, alt, tags, description, contain, sort_order)
values
  (
    'earthcare',
    'EarthCare',
    '/images/EarthCare.webp',
    'EarthCare App',
    array['Mobile', 'Cloud'],
    'Mobile application for environmental damage reporting. Architected the database, developed the backend utilizing modern cloud services, and implemented a robust real-time notification system.',
    false,
    1
  ),
  (
    'aquasync',
    'AquaSync',
    '/images/AquaSync.webp',
    'AquaSync Dashboard',
    array['IoT', 'Web'],
    'IoT & Web-based automated catfish pond monitoring system. Developed real-time data communications and water quality monitoring algorithms.',
    false,
    2
  ),
  (
    'berbagi',
    'Berbagi',
    '/images/berbagi.webp',
    'Berbagi Platform UI',
    array['Web', 'Laravel Blade'],
    'A comprehensive web system for the donation and distribution of used goods. Served as Frontend Developer utilizing Laravel Blade to create an accessible, responsive, and intuitive user interface for donors and administrators.',
    false,
    3
  ),
  (
    'sipakan',
    'SiPakan',
    '/images/sipakan.webp',
    'SiPakan Mobile App',
    array['Mobile', 'IoT'],
    'Optimalisasi Sistem Distribusi Pakan dan Monitoring Kesehatan Ternak Ayam Berbasis Digital. Developed a comprehensive mobile dashboard to streamline automated feed distribution and provide real-time digital monitoring for poultry livestock health, including temperature and humidity tracking.',
    false,
    4
  )
on conflict (slug) do nothing;

-- 7. Seed initial experiences (only if empty)
insert into public.experiences (title, org, period, description, highlights, sort_order)
select
  v.title,
  v.org,
  v.period,
  v.description,
  v.highlights,
  v.sort_order
from (
  values
    (
      'Full Stack Developer (Internship)',
      'PT Sieto Utama (ERA KITA)',
      'Aug 2026 – Present · Surabaya, East Java (On-site)',
      null,
      array[
        'Developed and maintained end-to-end web application features, building responsive front-end interfaces and scalable back-end services.',
        'Designed and integrated RESTful APIs, managed relational database operations, and optimized overall application performance.',
        'Collaborated with cross-functional teams to translate business requirements into clean, maintainable code and ensure reliable deployments.'
      ],
      1
    ),
    (
      'Teaching Assistant - Software Engineering Laboratory (Part-time)',
      'Universitas Jember',
      'Jul 2026 – Present · Jember, East Java (Hybrid)',
      null,
      array[
        'Facilitated weekly laboratory sessions and provided hands-on technical mentoring for undergraduate students across core Software Engineering courses.',
        'Evaluated practicum assignments, software project deliverables, and lab reports, offering structured feedback to reinforce engineering best practices.',
        'Collaborated with fellow teaching assistants to standardize grading rubrics, coordinate lab schedules, and streamline final report verification.'
      ],
      2
    ),
    (
      'Technology Division – PPK ORMAWA BEM FKM UNEJ (Contract)',
      'Universitas Jember',
      'Feb 2026 – Present · Jember, East Java (Hybrid)',
      'Served in the Technology Division for the PPK ORMAWA (Program Penguatan Kapasitas Organisasi Kemahasiswaan) initiative by BEM FKM Universitas Jember, developing digital solutions for the Desa Tangguh Bencana (Destana) program in Desa Nogosari.',
      array[
        'Designed intuitive user interfaces in Figma and built the responsive web platform to support village-level disaster preparedness.',
        'Integrated the web platform with an IoT-based flood monitoring system to track water conditions and support real-time early warning visibility.',
        'Developed a web-based data management feature to record and organize information on flood-affected residents and areas for faster emergency response.',
        'Collaborated with cross-functional student teams and local village stakeholders to align technical features with community disaster mitigation workflows.'
      ],
      3
    )
) as v(title, org, period, description, highlights, sort_order)
where not exists (select 1 from public.experiences);
