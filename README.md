# Tiny Wonders CMS

React + Supabase starter for a premium baby boutique storefront and CMS.

## Run locally

```bash
npm install
npm run dev
```

Before pushing to GitHub:

```bash
npm run verify
```

## Supabase

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Create Auth users for customers normally through `/login`.
5. For CMS access, create an Auth user and add its `id` to `public.admin_users`.

Example admin grant:

```sql
insert into public.admin_users (user_id)
select id
from auth.users
where email = 'admin@example.com'
on conflict (user_id) do nothing;
```

Without Supabase env values, the app runs in demo mode with local seed data.

Useful routes:
- `/login` - customer login and registration.
- `/account` - customer account area.
- `/cms/login` - admin login.
- `/cms` - admin CMS, available only for users listed in `public.admin_users`.
