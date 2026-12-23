# AgriCollect

A browser-based agricultural produce collection management MVP built with HTML, CSS and JavaScript.

## Run locally

1. Use VS Code Live Server, or serve over HTTP on Windows:

   ```powershell
   py -m http.server 5500
   ```

2. Open `http://localhost:5500/management.html`. Supabase sign-in requires HTTP/HTTPS; opening the file directly with `file://` is not supported.

## Supabase sign-in

The login uses Supabase Auth. Before deploying:

1. In Supabase, open **Project Settings → API Keys** and copy the **publishable** key (or legacy `anon` key). Never use a `service_role` or secret key in this frontend.
2. Edit `supabase-config.js` and replace `PASTE_SUPABASE_PUBLISHABLE_OR_ANON_KEY_HERE` with that public key. The project URL is already set.
3. Staff accounts must be created by an administrator under **Authentication → Users**. Farmers and buyers can register from the sign-in page. Registration creates a Supabase Auth user and returns to sign-in; if email confirmation is enabled in Supabase, they must confirm their email before signing in. Self-registration only accepts the `farmer` and `buyer` roles; staff roles must be assigned by an administrator in trusted `app_metadata`.
4. To assign a staff role, use the Supabase SQL Editor. Replace the email and role below with the staff account and one of `admin`, `manager`, `officer`, `inspector`, `storekeeper`, `finance`, or `transport`:

   ```sql
   update auth.users
   set raw_app_meta_data =
     coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'manager')
   where email = 'manager@example.com';
   ```

   Users must sign out and back in after a staff role change. A self-registered farmer or buyer can be linked to a cooperative record later by an administrator. Never grant a staff role based on public registration metadata.
5. In **Authentication → URL Configuration**, set the Site URL to your deployed website and add its URL to the redirect allow list. Add `http://localhost:5500` for local testing.
6. Deploy the changed files to Vercel. Share the deployed website URL with users; they do not need access to your Vercel account to visit it.

The role controls the displayed menus only. This static MVP stores cooperative transactions in each browser's `localStorage`; data is not shared between users or devices and the browser UI is not a security boundary. Self-registration does not create/link a farmer or buyer database record. Do not use it for real cooperative records or sensitive information until the data is moved to Supabase tables with row-level security (RLS) and all role permissions are enforced by database policies or a trusted backend.

## Supabase database schema

The initial database schema is in `supabase/schema.sql`. In the Supabase dashboard for the project configured in `supabase-config.js`, open **SQL Editor**, paste the file contents, and run it. It creates the tables and indexes for cooperative records and enables RLS on every table. It intentionally adds no client-access policies, so the frontend cannot read or change these records until role-specific policies and database integration have been implemented.

## Data

Sample cooperative data is persisted in browser `localStorage`. To reset it, run this in the browser console:

```javascript
localStorage.removeItem("agricollect_mvp_v1");
location.reload();
```
