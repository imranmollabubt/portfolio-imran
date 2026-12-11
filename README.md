# Imran Molla: professional website

Live at **https://imranmolla.netlify.app**

A fully dynamic personal website: blog, project case studies, gallery, services, learning, contact inbox, comments, likes, view counts and a newsletter, all managed from your own admin dashboard at **/admin**.

- **Website:** Next.js, hosted on Netlify (free plan). Every push to `main` redeploys automatically.
- **Database, login and image storage:** Supabase (free plan).

## Your admin dashboard

📘 **Step-by-step editing guide: [GUIDE.md](GUIDE.md)**

Go to **https://imranmolla.netlify.app/admin/**

**First time only:** choose *Create the first admin account*, enter your email and a password, then confirm the email Supabase sends you. The first account becomes the only admin; after that nobody else can claim admin.

| Section | What you do there |
|---|---|
| Dashboard | Visitors per day, top pages, where visitors come from, popular posts, latest messages |
| Posts | Write and publish blog posts (markdown editor with image upload, drafts, scheduling, tags, cover image) |
| Projects | Add or edit project case studies |
| Gallery | Photo albums |
| Pages content | Experience, skills, certifications, testimonials, services, learning, privacy policy |
| Comments | Approve, hide or delete comments (new comments wait for your approval) |
| Messages | Contact form inbox |
| Subscribers | Newsletter list, export as CSV |
| Media | Upload and copy links to images and files |
| Settings | Profile, photo, home page numbers, menu, theme colour, SEO, and switches for comments, likes, newsletter and view counts |

Changes show on the site straight away (use **Refresh site** in the admin if a page looks out of date).

## Settings on Netlify

Project → Configuration → Environment variables:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key (safe to be public; security comes from the database rules) |
| `NEXT_PUBLIC_SITE_URL` | `https://imranmolla.netlify.app` (or your own domain) |

Never put the Supabase **secret / service_role** key here.

Optional extras (email copies of contact messages via Web3Forms, GoatCounter statistics) are set in the admin under Settings.

## Database

`supabase/migrations/0001_init.sql` creates all tables, security rules and the `media` storage bucket. `supabase/seed.sql` loads the starter content (regenerate it from `/content` with `npm run seed`). Both are run once in Supabase → SQL Editor.

In Supabase → Authentication → URL Configuration, the Site URL and redirect URL must point at the live site.

## Custom domain (optional, about USD 10–15 a year)

Buy a domain, add it in Netlify → Domain management, then update `NEXT_PUBLIC_SITE_URL` and the Supabase URL Configuration to the new address.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the two Supabase values
npm run dev
```

Without Supabase values the site still runs, using the starter files in `/content` (read only, no admin).
