# Imran Molla: professional website

A clean, multi-page personal website with a blog, project case studies, a gallery and a working contact form. It's hosted **free** on GitHub Pages, and you can edit everything yourself from a free admin panel, including on your phone.

## Pages

| Page | What's on it | Edit it in the admin panel under |
|---|---|---|
| Home | Photo, statement, key numbers, expertise, featured projects, credentials, latest articles | 👤 Profile & site settings, plus the sections below |
| About | Story, experience timeline, skills, certifications, education, testimonials | 👤 Profile, 💼 Experience, 🧰 Skills, 🏅 Certifications, 💬 Testimonials |
| Projects | Filterable, searchable catalogue; each project has its own case-study page | 🚀 Projects & tools |
| Insights | Blog with categories, search, sorting, paging, share buttons and an RSS feed | ✍️ Insights (blog posts) |
| Services | What you offer | 🛠 Services |
| Learning | Courses, workshops, videos, slides | 🎓 Learning |
| Gallery | Photo albums with a full-screen viewer | 📷 Gallery albums |
| Contact | Form that emails you (your address stays private), plus social links | 👤 Profile → Contact form |
| Privacy policy | | 🔒 Privacy policy |

Show, hide or reorder menu pages under **👤 Profile & site settings → Menu**.

## Editing your site

1. Open https://app.pagescms.org and click **Sign in with GitHub**.
2. Approve access to this repository and open it.
3. Pick a section on the left, make your changes and click **Save**.
4. The site updates in about 1–2 minutes. You can watch progress in the repo's **Actions** tab.

**Write a blog post:** ✍️ Insights → **Add an entry** → fill in the title, date, category and summary → write the article (you can add images, headings, lists, links and code) → **Save**. Tick **Hide (draft)** to save it without publishing.

**Add a project:** 🚀 Projects & tools → **Add an entry**. Fill in the challenge, write-up, results, numbers and screenshots to get a full case-study page.

**Add photos:** 📷 Gallery albums → **Add an entry** → give the album a title and add photos.

**Upload your CV:** 👤 Profile & site settings → Profile → CV. A "Download CV" button appears automatically.

### Turn on the contact form (one time, free)

1. Go to https://web3forms.com, enter the email address where you want to receive messages, and get your **access key** by email.
2. In the admin panel: 👤 Profile & site settings → Contact form → paste it into **Web3Forms access key** → Save.

Messages then go to your inbox, and your email address is never shown on the site.

### Optional: visitor statistics

Sign up at https://www.goatcounter.com (free, no cookies) and enter your code under 👤 Profile & site settings → Visitor statistics.

## How it works

| Part | Tool | Cost |
|---|---|---|
| Site | Next.js static export | free |
| Hosting | GitHub Pages (`.github/workflows/deploy.yml`) | free |
| Admin panel | Pages CMS (`.pages.yml`) | free |
| Contact form | Web3Forms | free |
| Content | JSON and Markdown files in `content/` | free |

```
content/
  settings.json        profile, numbers, expertise, socials, menu, contact form, colour, SEO, footer
  posts/*.md           blog posts (one file each)
  projects/*.json      projects (one file each)
  gallery/*.json       photo albums (one file each)
  experience.json  skills.json  achievements.json  testimonials.json
  services.json  learning.json  privacy.md
public/uploads/        images uploaded from the admin panel
public/files/          CV and other PDFs
```

The site also creates `sitemap.xml`, `robots.txt` and `rss.xml` for Google and feed readers.

## Custom domain (optional, about USD 10–15 a year)

Buy a domain such as `imranmolla.com`, then add it in the repo's **Settings → Pages → Custom domain** and follow GitHub's DNS instructions. The site adjusts its links automatically.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
```
