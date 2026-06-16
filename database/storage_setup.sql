-- OPTION A: RUN THIS SIMPLIFIED SQL STATEMENT
-- This creates the bucket. (By default, Supabase allows public read if it's set to public: true)
insert into storage.buckets (id, name, public)
values ('report-images', 'report-images', true)
on conflict (id) do nothing;

/*
OPTION B: SETUP VIA SUPABASE DASHBOARD UI (Recommended to avoid permissions errors)

1. Go to the "Storage" section in the left sidebar of your Supabase Dashboard.
2. Click "New Bucket".
3. Name the bucket: "report-images".
4. Toggle "Public Bucket" to ON (this allows public viewing of report images).
5. Click "Save".

6. To set Policies:
   - Go to "Storage" -> "Policies" (or click "Permissions" on your bucket).
   - For "Allowed Operations", click "New Policy".
   - Select "Get started quickly" (templates).
   - Choose the template: "Give users insert access" (or "Allow uploads to authenticated users").
   - Click "Use this template" and save.
   - Choose the template: "Give public read access" and save.
*/
