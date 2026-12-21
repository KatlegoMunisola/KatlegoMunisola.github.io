import fs from "node:fs";
import MarkdownIt from "markdown-it";
import anchor from "markdown-it-anchor";
import hljs from "highlight.js";
import { parse } from "yaml";

const origin = "https://katlego.tech";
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
function page(url, title, desc, body) {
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
        url === "/blog/" ? 'content="website"' : 'content="article"',
      )
      .replace(
        '<div id="article"></div>',
        () => '<main id="main"><div id="writing">' + body + "</div></main>",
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
          '<h2><a href="' +
          p.url +
          '">' +
          escape(p.title) +
          "</a></h2><p>" +
          escape(p.description) +
          "</p></div>",
      )
      .join(""),
);
for (const p of posts)
  page(
    p.url,
    p.title + " — Katlego Munisola",
    p.description,
    '<a href="/blog/">← All posts</a><article><h1>' +
      escape(p.title) +
      "</h1>" +
      p.meta +
      p.body +
      "</article>",
  );

export default function blog() {
  return {
    name: "portfolio-blog",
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
