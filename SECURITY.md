# Security Notes

This project is a browser React app backed by Supabase. Browser code cannot keep secrets. Treat `VITE_SUPABASE_URL` and the Supabase publishable/anon key as public, and protect data with Row Level Security.

## Before Pushing To GitHub

Run:

```bash
npm run verify
```

Check:

- `.env`, `.env.local`, and `.env.*.local` are not committed.
- Never put `service_role`, `sb_secret_...`, Stripe secret keys, SMTP passwords, or server tokens in any `VITE_` variable.
- `.env.example` contains placeholders only.
- `supabase/schema.sql` has been applied in Supabase SQL Editor.
- The admin user exists in Supabase Auth and is added to `public.admin_users`.

## Admin Access

Create an Auth user first, then run:

```sql
insert into public.admin_users (user_id)
select id
from auth.users
where email = 'admin@example.com'
on conflict (user_id) do nothing;
```

Only users listed in `public.admin_users` can manage products, categories, orders, or other admins.

## Supabase Rules

- RLS is enabled and forced on exposed tables.
- Public users can read categories and published products only.
- Customers can read and update only their own profile.
- Orders and order items are admin-only until a checkout/order flow is implemented.
- The admin-check function lives in the `private` schema and is used only by RLS policies.

## Production Checklist

- Enable email confirmation in Supabase Auth for real customer accounts.
- Set strong password requirements and enable MFA for admin accounts where available.
- Restrict Supabase Auth redirect URLs to your real production domains.
- Rotate any key that was ever pasted into chat, committed, or shared publicly.
- Keep the service role key server-side only. This repo has no server runtime, so it should never appear here.
