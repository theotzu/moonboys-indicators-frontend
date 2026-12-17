import path from "node:path";
import { validateNewsDirectory } from "./news-sources.mjs";

// substackArticle is optional editorial copy. validateIssue accepts the field
// and checks its shape; editions without it stay valid.

const dir = path.join(process.cwd(), "data", "news");
const errors = validateNewsDirectory(dir);
if (errors.length > 0) {
  for (const error of errors) console.error(error);
  process.exit(1);
}
console.log(`news sources ok (${dir})`);
