#!/usr/bin/env bash
# Teste l'app dans Chromium (Playwright) avec une fausse base de données (tests/fake-supabase.js) :
# aucune donnée réelle n'est lue ni modifiée. Il faut Node.js, Playwright et Python 3 (serveur local, port 8773).
cd "$(dirname "$0")/.." || exit 1
curl -s -o /dev/null localhost:8773/ || { nohup setsid python3 -m http.server 8773 >/dev/null 2>&1 & sleep 1; }
out=$(timeout 150 node tests/app.js 2>&1); echo "$out"
echo "$out" | tail -1 | grep -q '^errors \[\]$'
