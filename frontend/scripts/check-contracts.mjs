import { execSync } from "node:child_process";
import { existsSync, readFileSync, unlinkSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const openapiPath = resolve(root, "../backend/openapi.json");
const currentTypesPath = resolve(root, "src/lib/api-types.generated.ts");
const tempTypesPath = resolve(root, "src/lib/.api-types.check.tmp.ts");

if (!existsSync(openapiPath)) {
  console.error(`ERROR: Missing OpenAPI schema at ${openapiPath}. Run backend export_openapi first.`);
  process.exit(1);
}

if (!existsSync(currentTypesPath)) {
  console.error(`ERROR: Missing generated types at ${currentTypesPath}. Run npm run generate:types.`);
  process.exit(1);
}

try {
  execSync(`npx openapi-typescript "${openapiPath}" -o "${tempTypesPath}"`, {
    stdio: "pipe",
  });

  const normalize = (content) => content.replace(/\r\n/g, "\n").trim();
  const committed = normalize(readFileSync(currentTypesPath, "utf8"));
  const fresh = normalize(readFileSync(tempTypesPath, "utf8"));

  if (committed !== fresh) {
    console.error("CONTRACT DRIFT DETECTED: src/lib/api-types.generated.ts is out of sync with backend/openapi.json.");
    console.error("Run `npm run generate:types` to regenerate.");
    process.exit(1);
  }

  console.log("API contracts verified: src/lib/api-types.generated.ts matches backend/openapi.json.");
} finally {
  if (existsSync(tempTypesPath)) {
    unlinkSync(tempTypesPath);
  }
}
