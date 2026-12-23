# Katlego Munisola

[Portfolio and blog](https://katlego.tech) of an assistant computer technician in Botswana practising cybersecurity.

Use Node 22.13 or newer on the Node 22 release line, or Node 24. Run `npm ci`, then `npm run dev`. Run `npm run build` and `npm run preview` to check the static site. GitHub Pages publishes dist on merge to main.

## Update the résumé

Replace `public/resume.pdf` with a public, searchable PDF. Restart the development server or rebuild the site. The build reads the file size, page count and PDF modification date (creation date if absent). It leaves the date out if neither is available. Check that the date reflects the revision you intend to share.

Review `/resume/` on a phone and desktop. Check the text selection, controls and file details. Verify **Download** and **Open PDF** both use the original `/resume.pdf`. The PDF renderer and its worker load only in the viewer.

## Update a project

Edit the shared homepage summaries in `content/projects.json` and the case study in `content/projects/{slug}.md`. Start the Markdown with a level-two heading. The build generates a page at `/projects/{slug}/` and adds it to the sitemap. The RSS feed only includes blog posts.

Set the optional `post` field to the slug of a published article to link it to the project. Keep the article URL stable. The thumbnail, title and card body open the case study. The GitHub and article links remain separate.

For screenshots, copy the original captures into `public/projects/{slug}/`. Use the PhishBlock entry as a guide for the file name, pixel dimensions, alt text and caption. Reuse the reviewed images in the project repository’s README. Remove private information before committing any files.

After a build, run `node --test scripts/pages.test.mjs` to check the generated pages. Check the [desktop homepage](docs/previews/home-dark-1440.png) and [mobile project page](docs/previews/projects-phishblock-light-390.png) for examples of the layout.

## Publish a post

Copy content/blog/example.md to a lowercase, hyphenated filename in the same folder. The filename becomes /blog/your-slug/. Use a unique slug. Edit the YAML metadata, set the date as YYYY-MM-DD and supply tags as a list. Featured articles appear first in the archive. Write Markdown below the header, starting with level-two headings. Put images in public and reference them with root-relative paths and descriptive alt text.

Only posts with draft set to false are built. Draft files remain visible in the public repository. Restart the dev server after editing Markdown. Preview the build, check the article and submit a pull request. Merging publishes the page, archive, RSS and sitemap together.

## Update practice and chess

In profiles.ts enter the public URL and username for each account. Fill in the updated date and any verified stats together. Leave unknown values null. Use a Chess.com or Lichess URL for Chess. Blank URLs hide cards and missing dates hide stats.

Keep employer information general. Review the homepage and public/resume.pdf together before publishing.

## Page transitions

Use ordinary links and the shared Vite entry point for new pages. The React shell plays the same 400 ms glitch on internal page arrivals, history restores and theme changes. No per-link handler or delay is needed. Direct visits and refreshes keep the original homepage name effect. Same-page anchors use native scrolling. Reduced motion disables the animations and their sound cues.

## Glitch audio

The header speaker control opts into the bundled tech-transition.wav sound and remembers the choice. On the homepage, enabling sound replays the name animation. Browsers may silence initial playback until the visitor interacts. Reduced motion suppresses both glitch effects and their audio.

For a new glitch, prefix the main CSS keyframe name with `glitch-` and run it under `prefers-reduced-motion: no-preference`. The shared listener plays a cue on animation start. Leave supporting layers unprefixed to avoid duplicate cues. The name animation gets a second pulse at its second visual burst.
