#!/bin/bash
# Double-click: serves this folder on this Mac only and opens the home page.
cd "$(dirname "$0")" || exit 1
url="http://localhost:4173/index.html"
if curl -s -o /dev/null --max-time 2 "http://localhost:4173/player.html"; then open "$url"; exit 0; fi
(sleep 1; open "$url") &
echo "Website chal rahi hai. Is window ko band karne se website bhi band ho jayegi."
exec python3 -m http.server 4173 --bind 127.0.0.1
