import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";

const root = process.cwd();
const ignoredDirs = new Set(["node_modules", "dist", ".git"]);
const allowedFiles = new Set([".env.example", "package-lock.json"]);
const suspiciousPatterns = [
  {
    label: "Supabase secret key",
    pattern: /sb_secret_[A-Za-z0-9_-]+/g,
  },
  {
    label: "Supabase service role assignment",
    pattern: /(SUPABASE_)?(SERVICE_ROLE|SECRET)(_KEY)?\s*=/i,
  },
  {
    label: "Hardcoded env value",
    pattern: /VITE_SUPABASE_(URL|ANON_KEY)\s*=\s*(?!your-)[^\s#]+/g,
  },
];

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (ignoredDirs.has(entry.name)) continue;

    const absolutePath = join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await listFiles(absolutePath)));
    } else {
      files.push(absolutePath);
    }
  }

  return files;
}

const findings = [];
const files = await listFiles(root);

for (const file of files) {
  const rel = relative(root, file).replaceAll("\\", "/");
  if (allowedFiles.has(rel)) continue;
  if (rel.startsWith(".env")) continue;

  const text = await readFile(file, "utf8").catch(() => "");
  for (const { label, pattern } of suspiciousPatterns) {
    pattern.lastIndex = 0;
    if (pattern.test(text)) {
      findings.push(`${rel}: ${label}`);
    }
  }
}

if (findings.length > 0) {
  console.error("Security check failed:");
  for (const finding of findings) console.error(`- ${finding}`);
  process.exit(1);
}

console.log("Security check passed: no obvious Supabase secrets found in tracked source files.");
