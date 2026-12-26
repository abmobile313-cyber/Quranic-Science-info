#!/bin/sh
# Runs the worker checks locally (needs Node 18+). Usage: sh tests/run.sh
set -e
cd "$(dirname "$0")"
sed 's#"cloudflare:sockets"#"./sock_stub.mjs"#' ../worker-code.txt > w.mjs
node --check w.mjs
for t in cron-calls backup-slot whatsapp-shield; do echo "== $t"; node $t.mjs; done
rm -f w.mjs
echo ALL DONE
