# ClickAFix — Supabase Database & Auth Setup

## 1. Environment Variables
Add these variables locally in `.env` (never commit `.env`) and in **Vercel → Project Settings → Environment Variables**:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (use the Supabase **Publishable** key only; never use the `secret` or `service_role` key in frontend/Vercel)
- `VITE_API_BASE_URL` (FastAPI Gemini backend URL)

## 2. Database Migrations
Run the SQL files inside `supabase/migrations/` in order in the Supabase SQL Editor:
1. `001_initial_schema.sql` — creates `profiles`, `complaints`, `complaint_updates`, `resolution_photos`, triggers, indexes, and enum check constraints.
2. `002_rls_policies.sql` — enables Row Level Security (RLS) so citizens can only insert complaints as themselves and only department officials can update complaints routed to their department.
3. `003_storage_policies.sql` — creates public bucket `complaint-images` (`image/jpeg`, `image/png`, max 5 MB) with authenticated user folder upload policies.

## 3. Role Provisioning & Pre-Seeded Official Accounts
- Public signups automatically receive `role = 'citizen'` via the `handle_new_user()` trigger.
- Official accounts are provisioned manually in Supabase Auth and promoted in `public.profiles`:
  - `sanitation.official@clickafix.demo` → `Municipal Corporation (Sanitation Wing)`

## 3. Role Provisioning & Pre-Seeded Official Accounts
- Public signups automatically receive `role = 'citizen'` via the `handle_new_user()` trigger.
- Official accounts are provisioned manually in Supabase Auth and promoted in `public.profiles`:

* **Garbage & Waste Management**
  * Department: `Municipal Corporation (Sanitation Wing)`
  * Official Login Email: `sanitation.official@clickafix.demo`
* **Roads & Public Infrastructure**
  * Department: `Municipal Corporation / PWD (Roads & Electrical Wing)`
  * Official Login Email: `roads.official@clickafix.demo`
* **Water Supply & Drainage**
  * Department: `Water Supply & Sewerage Board`
  * Official Login Email: `water.official@clickafix.demo`
* **Electricity**
  * Department: `Electricity Distribution Company (Discom)`
  * Official Login Email: `electricity.official@clickafix.demo`
* **Other**
  * Department: `Municipal Corporation (General Grievance Cell)`
  * Official Login Email: `general.official@clickafix.demo`