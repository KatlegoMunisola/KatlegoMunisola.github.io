---
title: Building PhishBlock — A Practical Approach to Phishing Defence
description: How I weighed domain names, page copy and password forms to decide when a browser extension should interrupt a sign-in.
date: 2026-12-21
tags: [Cybersecurity, JavaScript]
featured: true
draft: false
---

A BIUST alert about Office 365 phishing emails got me thinking about the moment after someone clicks a link. The sign-in page looks familiar. Their cursor is already in the password field. What could I show them that would make them pause?

I built [PhishBlock](https://github.com/KatlegoMunisola/PhishBlock) around that question. The hardest design choice was deciding when a warning deserved to cover the whole page.

## When is a clue enough?

A Microsoft logo on a university page is ordinary. A message asking someone to verify an account can be legitimate too. If I interrupt every time either appears, I give people a reason to dismiss the next warning.

I split the checks between the browser extension’s background script and a content script running on the page. The first checks the domain. The second can see the wording, branding and forms that the user encounters. It also watches for changes because a sign-in form can appear after the initial page loads.

## Walking through a decision

Take a hypothetical page with a recognised brand cue and two matching text patterns. PhishBlock adds 25 points for branding and 15 for each matching pattern. That makes 55. The extension reports the elevated score, but the page stays visible.

Now suppose the page adds a password form that submits over an insecure connection. That check adds 70 points. On the next scan, the total reaches 125 and the extension displays the reasons for the warning.

This is the decision in the [content script](https://github.com/KatlegoMunisola/PhishBlock/blob/374b2824b10936d38ef7538c9dba7fdcc6fb6e50/content.js), shortened to the interruption itself.

```js
if (score >= 60) {
  riskLevel = "malicious"
  triggerWarningOverlay(triggeredIndicators, score);
}
```

A lookalike domain alone adds 80 points. I gave it enough weight to trigger a warning even on a sparse page with very little text.

## What the score misses

That 125 exposes a problem with displaying the score out of 100. The rules add up independently. The number can exceed 100, and I have no measured probability to attach to it. I would put the reasons first and remove the denominator.

There are trade-offs in both directions. A legitimate sign-in service can receive credentials on a different domain. An unfamiliar page can also collect credentials without using any of the phrases I check. A quiet extension gives no guarantee about a page.

## What I’d test next

The repository includes local examples for text, forms and combined signals. I’d pair each with a legitimate example, record which rules fired and compare the results before changing any weights. I’d start with a university portal that hands sign-in to a separate identity provider.

The question I keep coming back to is whether a person reading the warning can explain what made the page suspicious. For that, “this form sends your password to a different domain” gives them more to work with than a large number.
