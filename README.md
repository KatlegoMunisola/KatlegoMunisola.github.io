# Katlego Munisola

[Portfolio and blog](https://katlego.tech) of an assistant computer technician in Botswana practising cybersecurity.

Use Node 20 or 22. Run `npm ci`, then `npm run dev`. Run `npm run build` and `npm run preview` to check the static site. GitHub Pages publishes dist on merge to main.

## Publish a post

Copy content/blog/example.md to a lowercase, hyphenated filename in the same folder. The filename becomes /blog/your-slug/. Use a unique slug. Edit the YAML metadata, set the date as YYYY-MM-DD and supply tags as a list. Featured articles appear first in the archive. Write Markdown below the header, starting with level-two headings. Put images in public and reference them with root-relative paths and descriptive alt text.

Only posts with draft set to false are built. Draft files remain visible in the public repository. Restart the dev server after editing Markdown. Preview the build, check the article and submit a pull request. Merging publishes the page, archive, RSS and sitemap together.

## Update practice and chess

In profiles.ts enter the public URL and username for each account. Fill in the updated date and any verified stats together. Leave unknown values null. Use a Chess.com or Lichess URL for Chess. Blank URLs hide cards and missing dates hide stats.

Keep employer information general. Review the homepage and public/resume.pdf together before publishing.

## Glitch audio

The header speaker control opts into the bundled tech-transition.wav sound and remembers the choice. On the homepage, enabling sound replays the name animation. Browsers may silence initial playback until the visitor interacts. Reduced motion suppresses both glitch effects and their audio.

For a new glitch, prefix the main CSS keyframe name with `glitch-` and run it under `prefers-reduced-motion: no-preference`. The shared listener plays a cue on animation start. Leave supporting layers unprefixed to avoid duplicate cues. The name animation gets a second pulse at its second visual burst.
