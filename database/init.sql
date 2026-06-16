-- Enable extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Drop existing triggers/functions if they exist
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

-- Create Profiles table
create table if not exists public.profiles (
    id uuid primary key references auth.users on delete cascade,
    name text not null,
    email text not null unique,
    phone text,
    role text not null check (role in ('Farmer', 'Biomass Buyer', 'Government Officer', 'Admin')),
    latitude numeric(10, 7),
    longitude numeric(10, 7),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Reports table
create table if not exists public.reports (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles(id) on delete cascade not null,
    report_type text not null check (report_type in ('Agricultural Waste', 'Crop Disease', 'Illegal Dumping')),
    image_url text,
    description text,
    crop_type text,
    latitude numeric(10, 7) not null,
    longitude numeric(10, 7) not null,
    status text not null default 'Pending' check (status in ('Pending', 'Processing', 'Resolved', 'Actioned')),
    ai_result jsonb default '{}'::jsonb,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Crop Alerts table
create table if not exists public.crop_alerts (
    id uuid primary key default gen_random_uuid(),
    disease_name text not null,
    severity text not null check (severity in ('Low', 'Medium', 'High', 'Critical')),
    latitude numeric(10, 7) not null,
    longitude numeric(10, 7) not null,
    radius_km numeric not null default 10,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Biomass Buyers table
create table if not exists public.biomass_buyers (
    id uuid primary key default gen_random_uuid(),
    company_name text not null,
    contact_person text not null,
    phone text not null,
    latitude numeric(10, 7) not null,
    longitude numeric(10, 7) not null,
    accepted_waste_types text[] not null,
    capacity numeric not null, -- in Metric Tons (MT) per month
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Government Schemes table
create table if not exists public.government_schemes (
    id uuid primary key default gen_random_uuid(),
    scheme_name text not null,
    description text not null,
    eligibility text not null,
    application_link text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Notifications table
create table if not exists public.notifications (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles(id) on delete cascade not null,
    title text not null,
    message text not null,
    read boolean not null default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Outbreak Clusters table
create table if not exists public.outbreak_clusters (
    id uuid primary key default gen_random_uuid(),
    disease_name text not null,
    latitude numeric(10, 7) not null,
    longitude numeric(10, 7) not null,
    severity text not null check (severity in ('Low', 'Medium', 'High', 'Critical')),
    affected_reports integer not null default 1,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.reports enable row level security;
alter table public.crop_alerts enable row level security;
alter table public.biomass_buyers enable row level security;
alter table public.government_schemes enable row level security;
alter table public.notifications enable row level security;
alter table public.outbreak_clusters enable row level security;

-- Profiles Policies
create policy "Allow public read access to profiles" on public.profiles
    for select using (true);

create policy "Allow users to update their own profile" on public.profiles
    for update using (auth.uid() = id);

create policy "Allow users to insert their own profile" on public.profiles
    for insert with check (auth.uid() = id);

-- Reports Policies
create policy "Allow read access to all reports for authenticated users" on public.reports
    for select using (auth.role() = 'authenticated');

create policy "Allow insert access to reports for authenticated users" on public.reports
    for insert with check (auth.uid() = user_id);

create policy "Allow users to update their own reports" on public.reports
    for update using (auth.uid() = user_id OR exists (
        select 1 from public.profiles where id = auth.uid() and role = 'Admin'
    ));

create policy "Allow users to delete their own reports" on public.reports
    for delete using (auth.uid() = user_id OR exists (
        select 1 from public.profiles where id = auth.uid() and role = 'Admin'
    ));

-- Crop Alerts Policies
create policy "Allow read access to crop alerts for authenticated users" on public.crop_alerts
    for select using (auth.role() = 'authenticated');

create policy "Allow admin/system insert/update/delete crop alerts" on public.crop_alerts
    for all using (true); -- Managed by backend with service role or simple access for demo

-- Biomass Buyers Policies
create policy "Allow read access to biomass buyers for authenticated users" on public.biomass_buyers
    for select using (auth.role() = 'authenticated');

create policy "Allow admin/system insert/update/delete biomass buyers" on public.biomass_buyers
    for all using (true);

-- Government Schemes Policies
create policy "Allow read access to schemes for authenticated users" on public.government_schemes
    for select using (auth.role() = 'authenticated');

create policy "Allow admin/system insert/update/delete schemes" on public.government_schemes
    for all using (true);

-- Notifications Policies
create policy "Allow users to read their own notifications" on public.notifications
    for select using (auth.uid() = user_id);

create policy "Allow users to update their own notifications" on public.notifications
    for update using (auth.uid() = user_id);

create policy "Allow users to delete their own notifications" on public.notifications
    for delete using (auth.uid() = user_id);

create policy "Allow system to insert notifications" on public.notifications
    for insert with check (true);

-- Outbreak Clusters Policies
create policy "Allow read access to outbreak clusters for authenticated users" on public.outbreak_clusters
    for select using (auth.role() = 'authenticated');

create policy "Allow admin/system insert/update/delete outbreak clusters" on public.outbreak_clusters
    for all using (true);


-- Automatic Profile Trigger Function
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email, role, phone, latitude, longitude)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', 'Farmer User'),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'Farmer'),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce((new.raw_user_meta_data->>'latitude')::numeric, 12.9716),
    coalesce((new.raw_user_meta_data->>'longitude')::numeric, 77.5946)
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger execution
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- SEED DATA FOR GOVERNMENT SCHEMES
insert into public.government_schemes (scheme_name, description, eligibility, application_link) values
('PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)', 'An initiative by the Government of India that provides up to Rs 6,000 per year in three equal installments to all small and marginal landholding farmer families.', 'All small and marginal farmers owning cultivable land up to 2 hectares.', 'https://pmkisan.gov.in/'),
('Sub-Mission on Agricultural Mechanization (SMAM)', 'Promotes agricultural mechanization by providing subsidies (40% to 50%) for purchasing high-tech farm machinery, tractors, and residue management tools.', 'Small, marginal, and women farmers, agricultural co-operatives.', 'https://agrimachinery.nic.in/'),
('PM Fasal Bima Yojana (Crop Insurance Scheme)', 'Provides financial support to farmers suffering crop loss or damage arising out of unforeseen events (natural calamities, pests, and diseases).', 'All farmers growing notified crops in notified areas including sharecroppers and tenant farmers.', 'https://pmfby.gov.in/'),
('CRM Scheme (Crop Residue Management)', 'Specifically aims to address air pollution from stubble burning by subsidizing in-situ crop residue management machinery (Super SMS, Happy Seeder, Mulcher, etc.).', 'Individual farmers and groups of farmers/cooperatives in Punjab, Haryana, UP, and NCT Delhi.', 'https://agricoop.nic.in/'),
('Paramparagat Krishi Vikas Yojana (PKVY)', 'Promotes organic farming practices through cluster approach and PGS certification, providing Rs 50,000 per hectare for 3 years to farmers adopting organic methods.', 'Farmers forming clusters of minimum 20 hectares in size.', 'https://pgsindia-dacfw.adhikari.net/pgsindia/');

-- SEED DATA FOR BIOMASS BUYERS (Indian Biomass Industry)
insert into public.biomass_buyers (company_name, contact_person, phone, latitude, longitude, accepted_waste_types, capacity) values
('Punjab Bio-Energy Corp', 'Sukhwinder Singh', '+919876543210', 30.9010, 75.8573, array['Wheat Straw', 'Paddy Straw', 'Sugarcane Bagasse'], 5000),
('Haryana Green Power Ltd', 'Rajesh Sharma', '+919988776655', 29.9695, 76.8783, array['Paddy Straw', 'Mustard Stalk', 'Cotton Stalk'], 3500),
('Veda Biofuels Ltd', 'Venkatesh Prasad', '+919443322110', 16.5062, 80.6480, array['Rice Husk', 'Sugarcane Bagasse', 'Coconut Shells'], 4000),
('Urja Bio-Energy Solutions', 'Amit Patel', '+919123456789', 22.3072, 73.1812, array['Cotton Stalk', 'Groundnut Shells', 'Mustard Stalk'], 2500),
('Karnataka Bio-Pellets Pvt Ltd', 'M. N. Rao', '+919001122334', 12.9716, 77.5946, array['Coconut Shells', 'Sugarcane Bagasse', 'Coffee Husk'], 3000);

-- Insert Demo Admin Profile inside Auth Users and Public Profiles table
-- Note: In Supabase, auth.users is managed by auth system, but for local testing / demo queries we can manually inject or handle it.
-- We will write a function/query that ensures an admin user exists or can be created.
-- In local Supabase CLI or when testing, users are created through signup, but we will seed an admin profile if needed.
-- Since inserting directly into auth.users requires a valid bcrypt hash, let's create a placeholder user in auth.users if it doesn't exist.
-- The following PL/pgSQL block inserts a default admin account (admin@agrilens.ai / admin123) if it does not exist.
do $$
declare
  admin_uid uuid := 'a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1';
begin
  if not exists (select 1 from auth.users where email = 'admin@agrilens.ai') then
    insert into auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, role, created_at, updated_at)
    values (
      admin_uid,
      '00000000-0000-0000-0000-000000000000',
      'admin@agrilens.ai',
      -- bcrypt hash for 'admin123'
      '$2a$10$TqyYJvH.Qy9g2f2.oIu1Oe9f2q4/h/l5p6.aC2Zg.v4.v5/c75p4W',
      now(),
      '{"provider": "email", "providers": ["email"]}'::jsonb,
      '{"name": "System Administrator", "role": "Admin", "phone": "+919999999999", "latitude": 12.9716, "longitude": 77.5946}'::jsonb,
      false,
      'authenticated',
      now(),
      now()
    );
  end if;
end;
$$;
