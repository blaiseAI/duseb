import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { runInNewContext } from "node:vm";
const read = (name) =>
  readFileSync(new URL("../src/" + name, import.meta.url), "utf8");
for (const name of ["index.html", "partners/index.html"]) {
  test(name + " has valid internal links and local dependencies", () => {
    const html = read(name);
    const base = new URL("../src/" + name, import.meta.url);
    for (const [, kind, url] of html.matchAll(/(href|src)="([^"]+)"/g)) {
      if (kind === "href" && /^(mailto:|https:)/.test(url)) continue;
      if (url.startsWith("#"))
        assert.ok(html.includes('id="' + url.slice(1) + '"'), url);
      else assert.ok(existsSync(new URL(url, base)), url);
    }
    assert.doesNotMatch(
      html,
      /\b(?:iframe|form)\b|concept-film|StageShow|menu-film|menu assistant|doop\.design/i,
    );
  });
}
test("V2 uses the selected hero", () => {
  assert.match(
    read("index.html").replace(/\s+/g, " "),
    /Bring us a problem worth solving\. We’ll work alongside your team to build the software and AI tools you need and keep them running\./,
  );
});
test("referrals use email and calculate 10% of collected fees", () => {
  assert.match(
    read("partners/index.html"),
    /mailto:[^"]+Client%20introduction/,
  );
  const fees = { value: 25000, setAttribute() {}, style: { setProperty() {} } };
  const nodes = { fees, sum: {}, reward: {} };
  runInNewContext(read("partners.js"), {
    document: { getElementById: (id) => nodes[id] },
  });
  assert.equal(nodes.reward.value, "$2,500");
  for (const [value, result] of [
    [1000, "$100"],
    [100000, "$10,000"],
  ]) {
    fees.value = value;
    fees.oninput();
    assert.equal(nodes.reward.value, result);
  }
});

test("production metadata and social image use duseb.pro", () => {
  const site = "https://duseb.pro/";
  assert.ok(read("robots.txt").includes("Sitemap: " + site + "sitemap.xml"));
  for (const route of ["", "partners/"]) {
    const html = read(route + "index.html");
    assert.ok(html.includes(`rel="canonical" href="${site}${route}"`));
    assert.ok(html.includes(site + "assets/duseb-social.png"));
    assert.ok(read("sitemap.xml").includes(`<loc>${site}${route}</loc>`));
  }
  const png = readFileSync(new URL("../src/assets/duseb-social.png", import.meta.url));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});
