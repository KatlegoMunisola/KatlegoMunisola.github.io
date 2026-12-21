import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");
const projects = JSON.parse(read("content/projects.json"));
const sitemap = read("dist/sitemap.xml");
const rss = read("dist/rss.xml");
const archive = read("dist/blog/index.html");

for (const { slug, repo, post, screenshots = [] } of projects) {
  test(slug + " has a standalone case study and working destinations", () => {
    const path = "/projects/" + slug + "/";
    const html = read("dist" + path + "index.html");
    assert.ok(html.includes('rel="canonical" href="https://katlego.tech' + path + '"'));
    assert.ok(sitemap.includes("https://katlego.tech" + path));
    assert.ok(!rss.includes(path));
    assert.match(html, /href="\/#projects"/);
    assert.ok(html.includes('href="https://github.com/KatlegoMunisola/' + repo + '"'));
    assert.match(html, /<article id="writing"><h2/);
    if (post) {
      const url = "/blog/" + post + "/";
      assert.ok(html.includes('href="' + url + '"'));
      const article = read("dist" + url + "index.html");
      assert.ok(article.includes('href="' + path + '"'));
      assert.ok(article.includes('href="/blog/"'));
      assert.ok(archive.includes('class="card-link" href="' + url + '"'));
      assert.ok(rss.includes(url));
    }
    for (const shot of screenshots) {
      const src = path + shot.file;
      assert.ok(shot.alt && shot.caption && shot.width > 0 && shot.height > 0);
      assert.ok(html.includes('src="' + src + '"') && existsSync("dist" + src));
    }
  });
}

test("the example draft stays out of public pages and feeds", () => {
  assert.ok(!existsSync("dist/blog/example/index.html"));
  for (const output of [archive, rss, sitemap]) {
    assert.ok(!output.includes("/blog/example/"));
  }
});
