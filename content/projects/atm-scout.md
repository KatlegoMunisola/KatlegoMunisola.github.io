## A pin tells only half the story

A map can tell me where the nearest ATM is. Before I make the trip, I also want to know when someone last got cash there. Those are two different questions. An ATM’s location might stay the same for years while the answer to the second question changes in an afternoon.

I used Mapbox to put the machines on a map and Supabase to store reports. Someone at a machine can mark it as working, out of cash or out of order. They can also record which notes it dispensed.

## Why check distance twice?

The app checks the phone’s position so someone too far away can find out before submitting. I also put the rule in the [database function that saves reports](https://github.com/KatlegoMunisola/atm-scout/blob/d0d8011677d69a37b9464eb42ea3811eb6814be7/supabase/migrations/20260722100200_rpc_submit_report.sql).

The function requires a signed-in user. It looks up the ATM’s stored location and uses PostGIS to compare it with the coordinates in the report. If they’re more than 50 metres apart, it rejects the update before writing it. That keeps the same distance rule in place even if another client submits a report.

## When yesterday’s answer goes stale

Consider three people who visit the same machine. Two report that it works. The third finds it empty. Showing the latest status helps the next visitor, but the disagreement matters too.

ATM Scout checks the three most recent reports. Three matching reports with a recent update earn high confidence. If more than four days pass without a report, a scheduled check resets the status to unknown. A quiet machine stops looking like a reliable source of cash.

## What proximity can tell us

Location readings can drift indoors, and a misplaced pin can put someone at the machine outside the allowed radius. Even accurate coordinates only establish distance. The map still depends on people reporting what happened, and the machine may run out of cash before the next visitor arrives.
