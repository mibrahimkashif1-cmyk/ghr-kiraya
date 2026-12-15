# Ghar Kiraya – House / Portion Rental Website

Owners create an account, upload photos of their house, portion or room, and renters browse, filter, and contact them by WhatsApp or phone.

**Stack:** Next.js 14 (frontend) · Supabase (database, login, photo storage) · Vercel (hosting). All have free plans.

---

## Step 1 – Set up Supabase (database + login + photos)

1. Go to https://supabase.com and sign up. Click **New project**. Choose any name and a database password, and pick the region closest to you. Wait about 2 minutes.
2. In the left menu open **SQL Editor** → **New query**.
3. Open the file `supabase/schema.sql` from this project, copy everything, paste it into the editor and click **Run**. This creates the tables, security rules and the `listing-images` photo bucket.
4. Go to **Project Settings → API**. Copy two values:
   - **Project URL**
   - **anon public** key
5. (Easier testing) Go to **Authentication → Providers → Email** and turn **off** "Confirm email". Turn it back on before a real launch.

## Step 2 – Upload to GitHub

1. Create a new repository on https://github.com (for example `ghar-kiraya`).
2. Unzip this project. On the repository page click **uploading an existing file** and drag in everything *inside* the unzipped folder (not the folder itself). `package.json` must be at the top level of the repo. Click **Commit changes**.

(The `.gitignore` file keeps secrets and `node_modules` out of GitHub. If your computer hides files starting with a dot, make sure `.gitignore` is included, or just skip it. It is not required to deploy.)

## Step 3 – Deploy on Vercel

1. Go to https://vercel.com, sign in with GitHub, and click **Add New → Project**. Pick your repository.
2. Vercel detects Next.js automatically. Before clicking Deploy, open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | your Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your anon public key |

3. Click **Deploy**. After about a minute you get a live link.
4. In Supabase go to **Authentication → URL Configuration** and set **Site URL** to your Vercel link (needed for email confirmation links).

## Run on your own computer (optional)

```
npm install
copy .env.example to .env.local and fill in your two values
npm run dev
```
Open http://localhost:3000

---

## Managing the site (you as admin)

Everything is done in the Supabase dashboard, under **Table Editor**:

- **Remove a fake or bad listing:** open `listings`, find the row, set `blocked` to `true`. It disappears from the site immediately, and the owner cannot undo it.
- **See reports:** open the `reports` table. Each row points to a `listing_id`.
- **See all users:** Authentication → Users.

## How it works

| Page | File |
|---|---|
| Home, search and filters | `app/page.js` |
| Property page with gallery, WhatsApp and call buttons | `app/listings/[id]/page.js` |
| Post a property with photo upload | `app/post/page.js` |
| Owner dashboard: mark rented, hide, delete | `app/my/page.js` |
| Login / sign up | `app/login/page.js` |
| Database tables and security rules | `supabase/schema.sql` |

Security: the database rules (Row Level Security) make sure owners can only edit or delete their own listings and upload photos only into their own folder.

## Ideas for later

- Admin approval before a listing goes live
- Google login, SMS/OTP verification of phone numbers
- Map view, favourites, urdu language
- Image compression before upload, and a custom domain (Vercel → Settings → Domains)
