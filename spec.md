# MarketPulse

## Current State
Backend loads a full batch of news on deploy and replaces all articles every 24 hours via a recurring timer. Articles are never individually purged by age between batch loads. Manually added articles could accumulate indefinitely.

## Requested Changes (Diff)

### Add
- An hourly cleanup timer in the backend that removes any NewsArticle whose `timestamp` is older than 24 hours.

### Modify
- `main.mo`: add `cleanupOldArticles` internal function and an hourly `Timer.recurringTimer` that calls it.

### Remove
- Nothing.

## Implementation Plan
1. In `main.mo`, add `cleanupOldArticles` function: iterate all articles, remove any where `Time.now() - article.timestamp > 86_400_000_000_000` (24h in nanoseconds).
2. Register a `Timer.recurringTimer` with `#seconds(3600)` that calls `cleanupOldArticles`.
