## Saving lunch on a bad connection

Imagine logging lunch at a café. You remember the ingredients now, but your phone has no signal. By the time you get home, it’s easy to forget the sauce or the side dish. A diary that needs a network connection to save that meal misses the moment it was designed for.

BiteWise was my final year project at BIUST. I wanted someone to record a meal while the details were fresh, then come back later to add symptoms, sleep or stress. The Android beta puts those entries in the same diary.

## The phone holds the working copy

I made SQLite the place the app reads and writes entries. Saving lunch creates a record on the phone and marks it as waiting to sync. The diary can display it immediately. A person who never sets up cloud backup can keep using the local diary.

With Firebase configured and a user signed in, the [sync service](https://github.com/KatlegoMunisola/BiteWise/blob/76b5be27577447c5ba48811a86b60be2f98f752f/services/sync.ts) looks for records waiting to be uploaded. It writes them to that user’s Firestore collections, then checks for changes since the last successful pull.

## What still needs a connection

Typing a meal and recording symptoms work offline. Looking up a barcode needs a product database, and analysing a photo sends a request to a separate service. Keeping manual entry available gives someone a way to finish the task when either service is out of reach.

## Two edits to the same meal

The sync logic compares timestamps when it pulls changes. It doesn’t merge individual fields. If I correct the portion size on one device and add an ingredient on another, one version of the meal can replace the other.

That’s the trade-off I’d test next. I’d edit the same entry on two disconnected phones, reconnect them in both orders and check exactly what each diary keeps.
