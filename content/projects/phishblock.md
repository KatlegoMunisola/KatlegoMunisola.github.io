## The moment before a password leaves the page

Someone follows a link in an email. The page looks familiar, right down to the sign-in button. The part they can’t see is where the form will send their password. That’s the gap I wanted PhishBlock to address.

I split the work between two parts of the extension. A background worker checks the domain against trusted sites and looks for close imitations. A script on the page checks the wording, the branding and the form itself. It watches for changes too, so a form that appears after the first scan gets checked.

## When to interrupt

A university help page might mention Office 365 and urge someone to act quickly. Covering that page with a warning would make a useful message harder to read. I gave those clues less weight than the destination of a password form.

A recognised brand cue adds 25 points. One matched urgency phrase adds another 15. At 40, the extension can flag the tab while leaving the page visible. A password form with an insecure destination adds 70 points on its own. That clears the 60-point threshold for a full warning.

## What the user sees

The warning lists the checks that fired and offers a way back. That list matters more to me than the total. It lets someone see why the page deserves a second look without asking them to inspect the form themselves.

## Where the rules fall short

A legitimate sign-in can hand off to another domain. A fraudulent page can also avoid the words I check. And because the rules add up independently, a score can exceed 100 even though the interface shows it out of 100. It isn’t a probability.

I’d put the reasons first, remove the denominator and compare each local example with a legitimate sign-in before adjusting the weights.
