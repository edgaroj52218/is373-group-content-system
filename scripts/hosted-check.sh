#!/usr/bin/env bash
# Usage: scripts/hosted-check.sh https://pathways.mohammedhammoudeh.duckdns.org
B=${1:?base url}
echo "== import record";   curl -s "$B/api/import-record"; echo
echo "== pathways";        curl -s "$B/api/pathways"; echo
echo "== SOC-style interests"
curl -s "$B/api/match?q=investigating+attacks+and+watching+networks" | head -c 400; echo
echo "== support-style interests"
curl -s "$B/api/match?q=fixing+computers+and+helping+people" | head -c 400; echo
echo "== unrelated interests (should be empty)"
curl -s "$B/api/match?q=baking+bread+and+painting"; echo
echo "== write attempt (should be 405)"
curl -s -o /dev/null -w "%{http_code}\n" -X POST "$B/api/match?q=x"
