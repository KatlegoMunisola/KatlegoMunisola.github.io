import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Github } from "lucide-react";
import fs from "node:fs";
import MarkdownIt from "markdown-it";
import anchor from "markdown-it-anchor";
import hljs from "highlight.js";
import { parse } from "yaml";
import { resumePage } from "./resume.mjs";

const githubIcon = renderToStaticMarkup(createElement(Github, { "aria-hidden": true }));
const origin = "https://katlego.tech";
const projects = JSON.parse(fs.readFileSync("content/projects.json", "utf8"));
const md = new MarkdownIt({
  highlight(code, lang) {
    const body = hljs.getLanguage(lang)
      ? hljs.highlight(code, { language: lang }).value
      : escape(code);
    return '<pre><code class="hljs">' + body + "</code></pre>";
  },
}).use(anchor, { permalink: anchor.permalink.headerLink() });
const escape = md.utils.escapeHtml;
const posts = fs
  .readdirSync("content/blog")
  .filter((f) => f.endsWith(".md"))
  .flatMap((file) => {
    const slug = file.slice(0, -3);
    const [, head, body] =
      fs
        .readFileSync("content/blog/" + file, "utf8")
        .match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/) || [];
    if (!head || !/^[a-z0-9-]+$/.test(slug)) throw Error(file);
    const p = parse(head);
    if (p.draft !== false) return [];
    const date = new Date(p.date);
    const meta = [
      ...p.tags,
      date.toISOString().slice(0, 10),
      Math.ceil(body.trim().split(/\s+/).length / 200) + " min read",
    ]
      .map(escape)
      .join(" · ");
    return [
      {
        ...p,
        body: md.render(body),
        url: "/blog/" + slug + "/",
        date,
        meta: "<small>" + meta + "</small>",
      },
    ];
  })
  .sort((a, b) => b.date - a.date);

const pages = new Map();
function page(url, title, desc, body, layout = "writing") {
  pages.set(url, (html) =>
    html
      .replace(
        /<title>.*?<\/title>/,
        () => "<title>" + escape(title) + "</title>",
      )
      .replace(
        /(name="description"|property="og:description") content="[^"]*"/g,
        (_, key) => key + ' content="' + escape(desc) + '"',
      )
      .replace(
        /property="og:title" content="[^"]*"/,
        () => 'property="og:title" content="' + escape(title) + '"',
      )
      .replaceAll(origin + "/", origin + url)
      .replace(
        'content="website"',
        url === "/blog/" || layout === "resume" ? 'content="website"' : 'content="article"',
      )
      .replace(
        '<div id="article"></div>',
        () => `<main id="main">${layout === "writing" && url !== "/blog/" ? '<div id="contents"></div>' : ""}<div id="${layout}">${body}</div></main>`,
      ),
  );
}
page(
  "/blog/",
  "Blog — Katlego Munisola",
  "Field notes on cybersecurity and building software.",
  "<h1>Blog<span>.</span></h1><p>Notes on cybersecurity and the software I build.</p>" +
    [...posts]
      .sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
      .map(
        (p) =>
          '<div class="entry">' +
          p.meta +
          '<h2><a class="card-link" href="' +
          p.url +
          '">' +
          escape(p.title) +
          "</a></h2><p>" +
          escape(p.description) +
          "</p></div>",
      )
      .join(""),
);
for (const p of posts) {
  const project = projects.find(item => item.post && p.url === `/blog/${item.post}/`);
  const related = project
    ? `<a href="/projects/${project.slug}/">View ${escape(project.title)} project →</a>`
    : "";
  page(
    p.url,
    p.title + " — Katlego Munisola",
    p.description,
    '<div class="reading-links"><div id="article-origin"></div><a href="/blog/">← All posts</a>' +
      related + '</div><article><h1>' +
      escape(p.title) +
      "</h1>" +
      p.meta +
      p.body +
      "</article>",
  );
}

for (const project of projects) {
  const { slug, title, repo, stack, post, problem, work } = project;
  const article = post && posts.find(p => p.url === `/blog/${post}/`);
  if (!/^[a-z0-9-]+$/.test(slug)) throw Error("Invalid project slug " + slug);
  const body = fs.readFileSync(`content/projects/${slug}.md`, "utf8");
  const github = `https://github.com/KatlegoMunisola/${encodeURIComponent(repo)}`;
  const captures = project.screenshots ?? [];
  const portrait = captures.every(({ width, height }) => height > width * 1.5);
  const screenshots = captures.map(({ file, alt, caption, width, height }) => {
    const src = `/projects/${slug}/${file}`;
    if (!fs.existsSync("public" + src)) throw Error("Missing screenshot " + src);
    return `<figure>
      <a href="${src}"><img loading="lazy" width="${width}" height="${height}" src="${src}" alt="${escape(alt)}"></a>
      <figcaption>${escape(caption)}</figcaption>
    </figure>`;
  }).join("");
  page(
    `/projects/${slug}/`,
    title + " — Katlego Munisola",
    problem + " " + work,
    `<a class="back" href="/#projects">← Selected projects</a>
    <div class="case-hero">
      <div>
        <small>${escape(stack)}</small>
        <h1>${escape(title)}<span>.</span></h1>
        <p>${escape(problem)} ${escape(work)}</p>
        <div class="actions">
          ${article ? `<a class="button" href="${article.url}">Read the write-up →</a>` : ""}
          <a class="repo-link" href="${github}">${githubIcon}View on GitHub</a>
        </div>
      </div>
      <div id="project-art" data-project="${slug}"></div>
    </div>
    <div class="project-reading"><div id="contents"></div><div class="project-body">
    <article id="writing">${md.render(body)}</article>
    ${screenshots ? `<section class="screens"><h2 id="project-screenshots">${escape(title)} in use</h2>
      <div class="${portrait ? "phone-screens" : "pair"}">${screenshots}</div></section>` : ""}
    </div></div>
    <div class="reading-links"><a href="/#projects">← Selected projects</a>
      ${article ? `<a href="${article.url}">Read the write-up →</a>` : `<a href="${github}">GitHub ↗</a>`}
    </div>`,
    "case-study",
  );
}

export default function blog() {
  return {
    name: "portfolio-blog",
    async buildStart() {
      page(
        "/resume/",
        "Résumé — Katlego Munisola",
        "Read or download Katlego Munisola’s résumé covering IT support, cybersecurity and software engineering.",
        await resumePage(),
        "resume",
      );
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const render = pages.get(req.url.split("?")[0]);
        if (!render) return next();
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(
          render(
            await server.transformIndexHtml(
              "/",
              fs.readFileSync("index.html", "utf8"),
            ),
          ),
        );
      });
    },
    writeBundle() {
      for (const [url, render] of pages) {
        fs.mkdirSync("dist" + url, { recursive: true });
        fs.writeFileSync(
          "dist" + url + "index.html",
          render(fs.readFileSync("dist/index.html", "utf8")),
        );
      }
      fs.writeFileSync(
        "dist/sitemap.xml",
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          ["/", ...pages.keys()]
            .map((u) => "<url><loc>" + origin + u + "</loc></url>")
            .join("") +
          "</urlset>",
      );
      fs.writeFileSync(
        "dist/rss.xml",
        '<rss version="2.0"><channel><title>Katlego Munisola</title><link>' +
          origin +
          "/blog/</link><description>Software and security</description>" +
          posts
            .map(
              (p) =>
                "<item><title>" +
                escape(p.title) +
                "</title><description>" +
                escape(p.description) +
                "</description><link>" +
                origin +
                p.url +
                "</link><guid>" +
                origin +
                p.url +
                "</guid><pubDate>" +
                p.date.toUTCString() +
                "</pubDate></item>",
            )
            .join("") +
          "</channel></rss>",
      );
    },
  };
}
