# Operations notes (Quranic Science automation)

## Rollback (if an update goes wrong)
- Worker: Cloudflare dashboard > Workers & Pages > quranic-science-automation > Deployments > pick the last good version > Rollback. Takes a few seconds.
- Website: GitHub repo > Commits > open the bad commit > Revert. GitHub Pages republishes by itself.
- The previous version of `worker-code.txt` is always in git history.

## Checks before every worker update
Run `sh tests/run.sh` (Node 18+). It checks the 50-calls-per-run limit of the Free plan, the 2 am backup run and the WhatsApp webhook shield.

## Logs
The worker writes one JSON line per important event (`lvl`, `msg`, ...): failed cron runs, requests slower than 1.5 s, requests that ended with an error. Search them in Cloudflare > Workers > quranic-science-automation > Logs. p50/p99 request time is on the Metrics tab of the same page.

## Free-plan limits worth remembering
- 50 outside calls per cron run: the cron now checks only a share of the courses each time (every course about every 45 minutes) and defers optional work to the next run. `CRON_ALL=on` turns that off.
- Every outside call times out after 15 seconds.
