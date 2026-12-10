// Fails the build with a clear message if an edited content file is broken.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const root = path.join(process.cwd(), "content");
let bad = 0;
const fail = (p, msg) => {
  bad++;
  console.error(`✗ ${path.relative(process.cwd(), p)}: ${msg}`);
};
const walk = (dir) => {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith(".json")) {
      try {
        JSON.parse(fs.readFileSync(p, "utf8"));
      } catch (e) {
        fail(p, e.message);
      }
    } else if (f.name.endsWith(".md")) {
      try {
        const { data } = matter(fs.readFileSync(p, "utf8"));
        if (dir.endsWith("posts") && !data.title) fail(p, "a blog post needs a title");
      } catch (e) {
        fail(p, e.message);
      }
    }
  }
};
walk(root);
const settings = JSON.parse(fs.readFileSync(path.join(root, "settings.json"), "utf8"));
if (!settings.profile?.name) fail(path.join(root, "settings.json"), "profile.name is required");
if (bad) process.exit(1);
console.log("✓ content OK");
