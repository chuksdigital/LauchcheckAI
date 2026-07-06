# Supabase setup — real accounts & database

LaunchCheck AI uses [Supabase](https://supabase.com) for authentication and a Postgres
database. Follow these steps once; then the app switches from demo mode (localStorage) to
real accounts with per-user data.

## 1. Create the project

1. Go to <https://supabase.com> and sign up (you can use your GitHub account).
2. Click **New project**. Pick your org, give it a name (e.g. `launchcheck-ai`), and set a
   strong database password (save it somewhere — you rarely need it, but don't lose it).
3. Choose the region closest to your users and click **Create new project**. Wait ~2 minutes
   while it provisions.

## 2. Create the database tables

1. In the project, open **SQL Editor** (left sidebar) → **New query**.
2. Open `supabase/schema.sql` from this repo, copy the whole file, paste it into the editor.
3. Click **Run**. You should see "Success". This creates the tables, the auto-profile trigger,
   and the row-level-security policies.

## 3. Grab your two keys

1. Go to **Project Settings** (gear icon) → **API**.
2. Copy the **Project URL** (looks like `https://abcd1234.supabase.co`).
3. Copy the **anon public** key (a long string). This key is safe for the browser — it is
   protected by the row-level-security policies. **Never** copy the `service_role` key here.

## 4. Add the keys

**Local development** — create a file named `.env.local` in the project root:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Then restart `npm run dev`.

**Production (Vercel)** — Project → **Settings → Environment Variables**, add the same two
variables, then redeploy.

## 5. Email confirmation (optional but recommended)

By default Supabase sends a confirmation email on signup. For quick testing you can turn this
off under **Authentication → Providers → Email → "Confirm email"** (toggle off). Turn it back
on before real launch.

---

Once the keys are in place, the app detects them (`isCloudEnabled`) and uses Supabase for
auth and data. Without them, it keeps running in demo mode so you can always explore the UI.
