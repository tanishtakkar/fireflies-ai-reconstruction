import fs from "node:fs";
import path from "node:path";

const DICT_DIR = path.resolve(process.cwd(), "src/i18n/dictionaries");
const LOCALES = ["en", "es", "de", "fr", "pt-BR"];

function flatten(obj, prefix = "") {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      Object.assign(out, flatten(v, key));
    } else {
      out[key] = v;
    }
  }
  return out;
}

const enRaw = JSON.parse(fs.readFileSync(path.join(DICT_DIR, "en.json"), "utf8"));
const enFlat = flatten(enRaw);
const enKeys = Object.keys(enFlat);

let failed = false;
for (const locale of LOCALES) {
  const filePath = path.join(DICT_DIR, `${locale}.json`);
  if (!fs.existsSync(filePath)) {
    console.error(`Missing dictionary file: ${filePath}`);
    failed = true;
    continue;
  }
  const data = flatten(JSON.parse(fs.readFileSync(filePath, "utf8")));
  const missing = enKeys.filter((k) => typeof data[k] !== "string" || data[k].trim() === "");
  if (missing.length > 0) {
    console.error(`[${locale}] Missing or empty keys (${missing.length}): ${missing.join(", ")}`);
    failed = true;
  } else {
    console.log(`[${locale}] OK — ${enKeys.length}/${enKeys.length} keys present`);
  }
}

if (failed) {
  process.exit(1);
}
console.log(`i18n dictionary verification passed across ${LOCALES.length} locales.`);
