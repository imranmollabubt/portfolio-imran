// Form definitions for the admin panel. Each field: { name, label, type, ...options }
// Types: string, text, markdown, image, file, boolean, number, date, select, tags, color, list (with fields)

export const POST_CATEGORIES = ["Networking", "MikroTik", "Windows Server & AD", "Cloud", "ERP & MIS", "AI Tools", "Security", "Career", "General"];

export const postSchema = [
  { name: "title", label: "Title", type: "string", required: true, wide: true },
  { name: "summary", label: "Summary", type: "text", help: "One or two sentences shown in lists, search results and on Google.", wide: true },
  { name: "body", label: "Article", type: "markdown", wide: true },
];
export const postSidebarSchema = [
  { name: "status", label: "Status", type: "select", options: ["draft", "published"], labels: { draft: "Draft (hidden)", published: "Published" } },
  { name: "published_at", label: "Publish date", type: "date", help: "A future date schedules the post." },
  { name: "category", label: "Category", type: "select", options: POST_CATEGORIES, creatable: true },
  { name: "tags", label: "Tags", type: "tags" },
  { name: "cover", label: "Cover image", type: "image" },
  { name: "featured", label: "Featured", type: "boolean" },
  { name: "slug", label: "Web address", type: "string", help: "Leave empty to create it from the title.", prefix: "/insights/" },
  { name: "seo_title", label: "Google title (optional)", type: "string" },
  { name: "seo_description", label: "Google description (optional)", type: "text" },
];

export const projectSchema = [
  { name: "title", label: "Title", type: "string", required: true, wide: true },
  { name: "summary", label: "Short summary", type: "text", wide: true },
  { name: "problem", label: "The challenge", type: "text", wide: true },
  { name: "body", label: "Full write-up (what I built and how)", type: "markdown", wide: true },
  { name: "results", label: "Results", type: "text", wide: true },
  {
    name: "metrics",
    label: "Results in numbers",
    type: "list",
    help: 'e.g. "80%" and "less time on attendance"',
    fields: [
      { name: "value", label: "Number", type: "string" },
      { name: "label", label: "Label", type: "string" },
    ],
    summary: "value",
  },
  {
    name: "gallery",
    label: "Screenshots",
    type: "list",
    fields: [
      { name: "image", label: "Image", type: "image" },
      { name: "caption", label: "Caption", type: "string" },
    ],
    summary: "caption",
  },
];
export const projectSidebarSchema = [
  { name: "published", label: "Visible on site", type: "boolean" },
  { name: "featured", label: "Show on home page", type: "boolean" },
  { name: "type", label: "Type", type: "select", options: ["Tool", "Infrastructure", "Course", "Experiment"], creatable: true },
  { name: "status", label: "Status", type: "string", help: "e.g. Deployed, Completed, In development" },
  { name: "sort_order", label: "Order (1 = first)", type: "number" },
  { name: "cover", label: "Cover image", type: "image" },
  { name: "role", label: "My role", type: "string" },
  { name: "stack", label: "Tools & technology", type: "tags" },
  { name: "live_url", label: "Live demo link", type: "string" },
  { name: "github_url", label: "GitHub link", type: "string" },
  { name: "video_url", label: "Video link (YouTube)", type: "string" },
  { name: "slug", label: "Web address", type: "string", prefix: "/projects/", help: "Leave empty to create it from the title." },
];

export const albumSchema = [
  { name: "title", label: "Album title", type: "string", required: true, wide: true },
  { name: "description", label: "Description", type: "text", wide: true },
  {
    name: "photos",
    label: "Photos",
    type: "list",
    bulkImages: "image",
    fields: [
      { name: "image", label: "Photo", type: "image" },
      { name: "caption", label: "Caption", type: "string" },
    ],
    summary: "caption",
  },
];
export const albumSidebarSchema = [
  { name: "published", label: "Visible on site", type: "boolean" },
  { name: "album_date", label: "Date", type: "date" },
  { name: "slug", label: "Web address name", type: "string", help: "Leave empty to create it from the title." },
];

export const siteSchema = [
  {
    name: "profile",
    label: "Profile",
    type: "object",
    fields: [
      { name: "name", label: "Full name", type: "string", required: true },
      { name: "eyebrow", label: "Small line above your name", type: "string" },
      { name: "title", label: "Current job title", type: "string" },
      { name: "tagline", label: "One-line statement", type: "text", help: "The big sentence under your name." },
      { name: "shortBio", label: "Short intro (home page)", type: "text" },
      { name: "bio", label: "About me (full story)", type: "markdown" },
      { name: "location", label: "Location", type: "string" },
      { name: "availability", label: "Status badge", type: "string", help: "e.g. Open to opportunities. Leave empty to hide." },
      { name: "photo", label: "Profile photo", type: "image" },
      { name: "cv", label: "CV (PDF)", type: "file", help: "Adds a Download CV button." },
    ],
  },
  { name: "stats", label: "Key numbers (home page)", type: "list", summary: "label", fields: [{ name: "value", label: "Number", type: "string", help: "e.g. 9+" }, { name: "label", label: "Label", type: "string" }] },
  { name: "expertise", label: "Areas of expertise (home page)", type: "list", summary: "title", fields: [{ name: "title", label: "Title", type: "string" }, { name: "text", label: "Description", type: "text" }] },
  {
    name: "socials",
    label: "Social links",
    type: "list",
    summary: "label",
    fields: [
      { name: "platform", label: "Icon", type: "select", options: ["linkedin", "github", "facebook", "youtube", "x", "instagram", "bdjobs", "email", "link"] },
      { name: "label", label: "Label", type: "string" },
      { name: "url", label: "URL", type: "string" },
    ],
  },
  {
    name: "nav",
    label: "Menu",
    type: "list",
    summary: "label",
    help: "Drag to reorder with the arrows. Untick Show to hide a page.",
    fields: [
      { name: "label", label: "Label", type: "string" },
      { name: "href", label: "Page", type: "select", options: ["/", "/about/", "/projects/", "/insights/", "/services/", "/learning/", "/gallery/", "/contact/"] },
      { name: "enabled", label: "Show", type: "boolean" },
    ],
  },
  {
    name: "features",
    label: "Features",
    type: "object",
    fields: [
      { name: "comments", label: "Comments on articles", type: "boolean" },
      { name: "likes", label: "Like button on articles", type: "boolean" },
      { name: "viewCounts", label: "Show view counts on articles", type: "boolean" },
      { name: "newsletter", label: "Newsletter sign-up", type: "boolean" },
    ],
  },
  {
    name: "contact",
    label: "Contact form",
    type: "object",
    fields: [
      { name: "intro", label: "Intro text", type: "text" },
      { name: "enquiryTypes", label: "Enquiry types", type: "tags" },
      { name: "whatsapp", label: "WhatsApp number (optional)", type: "string", help: "With country code, e.g. 8801XXXXXXXXX." },
      { name: "web3formsKey", label: "Email alerts: Web3Forms access key (optional)", type: "string", help: "Messages always arrive in your Inbox here. Add a free key from web3forms.com to also get them by email." },
    ],
  },
  {
    name: "theme",
    label: "Look",
    type: "object",
    fields: [
      { name: "accent", label: "Accent colour", type: "color" },
      { name: "defaultMode", label: "Default mode", type: "select", options: ["light", "dark"] },
    ],
  },
  {
    name: "seo",
    label: "Google & sharing",
    type: "object",
    fields: [
      { name: "title", label: "Site title", type: "string" },
      { name: "description", label: "Description", type: "text" },
    ],
  },
  { name: "analytics", label: "Extra analytics (optional)", type: "object", fields: [{ name: "goatcounter", label: "GoatCounter code", type: "string", help: "Your built-in stats work without this." }] },
  {
    name: "footer",
    label: "Footer",
    type: "object",
    fields: [
      { name: "text", label: "Footer line", type: "string" },
      { name: "copyright", label: "Copyright", type: "string" },
    ],
  },
];

// Simple list pages (one document each).
export const LISTS = {
  experience: {
    title: "Experience & education",
    help: "Start a line in the description with • to make it a bullet point.",
    summary: "title",
    sub: "organization",
    fields: [
      { name: "type", label: "Type", type: "select", options: ["work", "education"] },
      { name: "title", label: "Job title / degree", type: "string" },
      { name: "organization", label: "Company / school", type: "string" },
      { name: "location", label: "Location", type: "string" },
      { name: "start", label: "Start (e.g. Jul 2024)", type: "string" },
      { name: "end", label: "End (e.g. Present)", type: "string" },
      { name: "description", label: "Description", type: "text" },
    ],
  },
  skills: {
    title: "Skills",
    summary: "name",
    sub: "category",
    fields: [
      { name: "name", label: "Skill", type: "string" },
      { name: "category", label: "Group", type: "string", help: "Skills with the same group are shown together." },
    ],
  },
  achievements: {
    title: "Certifications & achievements",
    summary: "title",
    sub: "issuer",
    fields: [
      { name: "title", label: "Title", type: "string" },
      { name: "issuer", label: "Issuer", type: "string" },
      { name: "date", label: "Year", type: "string" },
      { name: "description", label: "Description", type: "text" },
      { name: "link", label: "Credential link", type: "string" },
      { name: "image", label: "Certificate image", type: "image" },
    ],
  },
  testimonials: {
    title: "Testimonials",
    summary: "name",
    sub: "role",
    fields: [
      { name: "quote", label: "Quote", type: "text" },
      { name: "name", label: "Name", type: "string" },
      { name: "role", label: "Role & company", type: "string" },
      { name: "photo", label: "Photo", type: "image" },
    ],
  },
  services: {
    title: "Services",
    summary: "title",
    fields: [
      { name: "title", label: "Service", type: "string" },
      { name: "summary", label: "Summary", type: "text" },
      { name: "includes", label: "What's included", type: "tags" },
      { name: "icon", label: "Icon", type: "select", options: ["server", "network", "chart", "teach", "shield", "code"] },
    ],
  },
  learning: {
    title: "Learning",
    summary: "title",
    sub: "type",
    fields: [
      { name: "title", label: "Title", type: "string" },
      { name: "type", label: "Type", type: "select", options: ["Course", "Workshop", "Training delivered", "Video", "Slides", "Guide"], creatable: true },
      { name: "date", label: "Date", type: "string" },
      { name: "description", label: "Description", type: "text" },
      { name: "link", label: "Link (YouTube, slides, PDF…)", type: "string" },
      { name: "image", label: "Image", type: "image" },
    ],
  },
};

export const privacySchema = [
  { name: "title", label: "Title", type: "string" },
  { name: "updated", label: "Last updated", type: "date" },
  { name: "body", label: "Text", type: "markdown" },
];
