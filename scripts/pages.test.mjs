import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");
const projects = JSON.parse(read("content/projects.json"));
const sitemap = read("dist/sitemap.xml");
const rss = read("dist/rss.xml");
const archive = read("dist/blog/index.html");

test("the résumé has a direct page, matching metadata and standalone file actions", () => {
  const html = read("dist/resume/index.html");
  const file = readFileSync("public/resume.pdf");
  assert.deepEqual(readFileSync("dist/resume.pdf"), file);
  assert.ok(sitemap.includes("<loc>https://katlego.tech/resume/</loc>"));
  assert.ok(!rss.includes("https://katlego.tech/resume/"));
  assert.ok(html.includes('rel="canonical" href="https://katlego.tech/resume/"'));
  assert.match(html, /<title>Résumé — Katlego Munisola<\/title>/);
  assert.ok(html.includes('id="resume-viewer"'));
  assert.doesNotMatch(html, /id="contents"/);
  assert.ok(html.includes((file.length / 1000).toFixed(1) + " kB"));
  assert.match(html, /<dt>Pages<\/dt><dd>[1-9]\d*<\/dd>/);
  assert.match(html, /href="\/resume.pdf" download=/);
  assert.match(html, /href="\/resume.pdf" target="_blank" rel="noopener"/);
  assert.doesNotMatch(read("dist/index.html"), /pdfRenderer|pdf\.worker|resume-viewer/);
});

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

test("reading tools are scoped to detail pages with unique section targets", () => {
  for (const output of [archive, read("dist/index.html")]) {
    assert.doesNotMatch(output, /id="contents"/);
  }
  for (const { slug, post, screenshots } of projects) {
    const project = read("dist/projects/" + slug + "/index.html");
    assert.match(project, /class="repo-link"[^>]*><svg[^>]*lucide-github[\s\S]*?<\/svg>View on GitHub<\/a>/);
    assert.match(project, /class="case-hero"[\s\S]+id="contents"[\s\S]+<article id="writing">/);
    if (screenshots?.length) {
      assert.match(project, /<h2 id="project-screenshots">/);
      for (const { file } of screenshots) {
        assert.ok(project.includes('<a href="/projects/' + slug + '/' + file + '"><img'));
      }
    }
    const pages = [project];
    if (post) pages.push(read("dist/blog/" + post + "/index.html"));
    for (const page of pages) {
      assert.match(page, /<div id="contents"><\/div><div (id="writing"|class="project-body")>/);
      const sections = Array.from(page.matchAll(/<h2 id="([^"]+)"/g), m => m[1]);
      assert.equal(sections.length, (page.match(/<h2\b/g) || []).length);
      assert.equal(new Set(sections).size, sections.length);
    }
  }
});
