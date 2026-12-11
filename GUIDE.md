# How to update your website

Everything on your site (text, pictures, blog posts, projects, gallery, CV) is changed from your own admin page. You never need to touch code. Changes appear on the live site within a few seconds of pressing **Save**.

## Before you start (one time only)

1. Make sure the Netlify environment variable `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` holds the full Supabase publishable key. Without it the admin page shows "Admin not connected yet".
2. Go to **https://imranmolla.netlify.app/admin/**
3. Click **Create your admin account**, enter your email and a password you choose, then click **Create account**.
4. Open the confirmation email from Supabase and click the link. You are now the site owner. Nobody else can become admin after you.

From then on, just go to **/admin/** and click **Sign in**. Forgot your password? Use **Reset password** on the same page.

## The admin menu at a glance

| Menu item | What it changes on the site |
|---|---|
| Dashboard | Nothing. Shows visitors, popular pages, latest messages |
| Blog posts | Insights page (your articles) |
| Projects | Projects page and the project cards on Home |
| Gallery | Gallery page (photo albums) |
| Media library | All uploaded pictures and PDFs in one place |
| Experience, Skills, Certifications, Testimonials | About page |
| Services, Learning, Privacy policy | Those pages |
| Inbox | Messages people send from the Contact page |
| Comments | Comments on your articles (you approve them first) |
| Subscribers | People who joined your newsletter |
| Profile & settings | Your name, photo, intro, CV, home page numbers, social links, menu, colours |

## How to change a picture

Every picture box in the admin works the same way:

1. Find the box (for example **Profile photo** or **Cover image**).
2. Click **Upload image** (or **Replace** if there is already one).
3. Choose the photo from your computer or phone.
4. Wait until "Uploading…" disappears and the new preview shows.
5. Click **Save** at the bottom of the page. Nothing changes on the site until you save.

Tips: use JPG or PNG under about 2 MB. A wide (landscape) picture works best for cover images; a square or portrait picture works best for your profile photo.

## Common tasks, step by step

### Change your profile photo, name, job title or intro

1. **Profile & settings** → **Profile** section.
2. Edit *Full name*, *Current job title*, *One-line statement* (the big sentence on Home), *Short intro* and *About me*.
3. Change the picture with **Profile photo** → **Replace**.
4. To add a CV download button, upload your PDF under **CV (PDF)**.
5. Click **Save**.

### Write a new blog post

1. **Blog posts** → **+ New post**.
2. Fill in *Title* and *Summary*, then write in *Article*. Use the toolbar for headings, bold, lists and links. Click **🖼 Image** in the toolbar to put a picture inside the article.
3. Add a **Cover image**, a *Category* and *Tags*.
4. Set *Status* to **Published** (or keep **Draft** to finish later). A future *Publish date* schedules it.
5. Click **Save & publish**.

To edit an existing post, click its title in the list. To hide one, change *Status* back to Draft.

### Add or edit a project

1. **Projects** → **+ New project** (or click an existing one).
2. Fill in title, summary, the challenge, the write-up and results.
3. Upload a **Cover image** and add **Screenshots** (each with a caption).
4. Tick **Visible on site**, and **Show on home page** if you want it featured. *Order* controls position (1 = first).
5. Click **Save**.

### Add photos to the gallery

1. **Gallery** → **+ New album**.
2. Give it a title, description and date.
3. Click **+ Upload photos** and select many photos at once. Add captions if you like, and use the arrows to reorder.
4. Tick **Visible on site** and click **Save**.

### Update experience, skills or certifications

1. Choose **Experience**, **Skills** or **Certifications** in the menu.
2. Edit any entry, use **New** to add one, **Move up / Move down** to reorder, **Remove** to delete.
3. Click **Save**.

### Change the home page numbers or social links

**Profile & settings** → *Key numbers (home page)* (for example "9+ years") and *Social links* (LinkedIn, GitHub, Facebook and so on). Click **Save**.

### Show, hide or rename menu pages

**Profile & settings** → **Menu**. Untick *Show* to hide a page, edit *Label* to rename it. Click **Save**.

### Turn comments, likes, views or the newsletter on or off

**Profile & settings** → **Features**, tick or untick, then **Save**.

## Messages and comments

- **Inbox**: every Contact form message lands here. A number on the menu shows unread ones. Want them by email too? Add a free Web3Forms key under **Profile & settings → Contact form**.
- **Comments**: new comments stay hidden until you approve them, so spam never appears on your site.

## If something looks wrong

- **Change not showing?** Make sure you clicked **Save** and saw "Saved. The live site is updated." Then refresh the page in your browser.
- **Picture didn't change?** Check the preview updated before saving, then refresh the site.
- **Can't sign in?** Use **Reset password** on the login page.
- Works on your phone too: open the same /admin/ address in your phone browser.
