// Fail if any page's script has a syntax error (the pages are not bundled or typechecked).
import { readdirSync, readFileSync } from "node:fs";
const dir = new URL("../web/", import.meta.url);
const read = (name) => readFileSync(new URL(name, dir), "utf8");
const pages = readdirSync(dir).filter((f) => f.endsWith(".html"));
if (!pages.includes("index.html")) throw new Error("web/index.html is missing");
for (const page of pages) {
  const html = read(page);
  // Each page is parsed together with the shared scripts it loads, as the browser runs them in one scope.
  const shared = [...html.matchAll(/<script src="\/([\w.-]+)"><\/script>/g)].map((m) => read(m[1]));
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (!inline.length) throw new Error(`no inline <script> found in web/${page}`);
  new Function([...shared, ...inline].join("\n")); // parses without running; throws SyntaxError
  console.log(`web/${page}: parses OK`);
}
