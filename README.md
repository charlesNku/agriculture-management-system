# AgriCollect

A browser-based agriculture collection and seed follow-up management MVP built with HTML, CSS and JavaScript.

The app supports produce collection, seed distributions to farmers, and follow-up visits to record planting stage, germination, observations, and the next visit date. Farmer accounts appear in the administrator's online registration list immediately after sign-up, without waiting for a product request. Farmers can request produce storage at RWF 10 per kilogram, submit a payment method and reference, and track payment verification, administrator approval, product delivery, and confirmation in their dashboard. Administrators receive in-app notifications for new farmer registrations, storage requests, submitted payments, and products awaiting confirmation.

## Run locally

1. Use VS Code Live Server, or serve over HTTP on Windows:

   ```powershell
   py -m http.server 5500
   ```

2. Open `http://localhost:5500/` for the public landing page, or `/management.html` for sign-in and the management workspace. Supabase sign-in requires HTTP/HTTPS; opening the file directly with `file://` is not supported.

## Supabase sign-in

The login uses Supabase Auth. Before deploying:

1. In Supabase, open **Project Settings → API Keys** and copy the **publishable** key (or legacy `anon` key). Never use a `service_role` or secret key in this frontend.
2. Edit `supabase-config.js` and replace `PASTE_SUPABASE_PUBLISHABLE_OR_ANON_KEY_HERE` with that public key. The project URL is already set.
3. Staff access is assigned by an administrator. Staff accounts can be created under **Authentication → Users**; applicants can also request officer access from the sign-in page, but the account stays unassigned and cannot access staff tools until an administrator assigns the officer role. Farmers and buyers can register from the sign-in page. Farmer registration requires a phone number and a district, sector, cell, and village selected in sequence; these details are stored in Supabase Auth user metadata and shown to administrators on the dashboard, in **Farmer management → Online farmer registrations**, and in **Users & Centres → Registered accounts**. The dashboard also lists buyer registrations and officer requests. Registration creates a Supabase Auth user and returns to sign-in; if email confirmation is enabled in Supabase, they must confirm their email before signing in. Staff roles must be assigned by an administrator in trusted `app_metadata`.
4. Run the updated `supabase/schema.sql` in the Supabase SQL Editor to create or update the administrator audit table and the farmer storage-request workflow. It is safe to rerun the schema file. The workflow stores each request in Supabase, calculates the fee at RWF 10/kg, requires an administrator to verify submitted payment details before approving delivery, enforces farmer/admin status transitions with RLS and database triggers, and creates in-app notifications for registrations, requests, payment reviews, and delivery status changes. Payment details are submitted for manual verification; the app does not process payments.
5. Deploy the protected administrator Edge Function. Install the Supabase CLI, log in, and link this project:

   ```powershell
   supabase login
   supabase link --project-ref ikkfumdlfwznagvokntf
   supabase functions deploy admin-users
   ```

   The function supplies the registered-account list, including farmer phone and location details, and securely applies administrator account updates and farmer-account deletion. Redeploy it after changing its code. It uses Supabase's server-side `SUPABASE_SERVICE_ROLE_KEY`; never put that key in `supabase-config.js` or frontend code.
6. To give the initial administrator access, first register that email in the app, then run this in the Supabase SQL Editor. Replace the example email with the administrator account:

   ```sql
   update auth.users
   set raw_app_meta_data =
     coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'admin')
   where email = 'admin@example.com';
   ```

   The administrator must sign out and back in after the role change. Farmer registrations are available from **Farmer management → Online farmer registrations**. Administrators can update their name, phone, and location, disable/restore access, and permanently delete farmer sign-in accounts; account changes are shown in the administrator activity list. It prevents disabling or demoting the last active administrator. Deletion removes the farmer's Supabase Authentication account (and any linked profile), but does not remove browser-local cooperative transactions.
7. In **Authentication → URL Configuration**, set the Site URL to your deployed website and add its URL to the redirect allow list. Add `http://localhost:5500` for local testing.
8. Deploy the changed frontend files to Vercel. Share the deployed website URL with users; they do not need access to your Vercel account to visit it.

System administrators see all operational menus, including Farmer management, and can manage accounts. The role controls displayed menus only. Farmer storage requests and their approval, sent, and confirmed statuses are shared through Supabase with row-level security. Other cooperative transactions and seed follow-up records remain in each browser's `localStorage`; those records are not shared between users or devices. Disabling an account blocks future sign-ins, but an already-open session may remain active until its access token expires. The administrator activity list currently records account changes only. Self-registration does not create/link a farmer or buyer database record. Do not use the browser-local records for real cooperative records or sensitive information until all transaction data is moved to Supabase and all role permissions are enforced by database policies or a trusted backend.

## Supabase database schema

The database schema is in `supabase/schema.sql`. In the Supabase dashboard for the project configured in `supabase-config.js`, open **SQL Editor**, paste the file contents, and run it. It creates the tables and indexes for cooperative records and enables RLS on every table. Farmer storage requests, fee calculation, workflow transitions, and notifications have role-specific policies and database triggers; other operational tables intentionally have no client-access policies until their role-specific policies and database integration are implemented.

## Data

Farmer records include name, phone, district, sector, cell, village, collection centre, and crops. New farmer entries require the complete location hierarchy; older records without a cell show "Not recorded."

The cascading Rwanda district, sector, cell, and village choices are bundled in `assets/rwanda-administrative-areas.js`. The names and boundaries come from geoBoundaries' Rwanda open administrative boundary data, sourced from Open Data Rwanda and represented for 2012. The source data is available under CC BY 4.0: https://www.geoboundaries.org/.

Sample cooperative data is persisted in browser `localStorage`. To reset it, run this in the browser console:

```javascript
localStorage.removeItem("agricollect_mvp_v1");
location.reload();
```
