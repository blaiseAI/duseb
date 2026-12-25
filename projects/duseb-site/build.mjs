import { cp, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL(".", import.meta.url));
const source = join(root, "src");
const output = join(root, "out");
// Rebuild the generated directory so retired assets never ship in later releases.
await rm(output, { recursive: true, force: true });
await cp(source, output, {
  recursive: true,
  filter: (path) => !path.slice(source.length).includes("/."),
});
console.log("Static site built in out/");
