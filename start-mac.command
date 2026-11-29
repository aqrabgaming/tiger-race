#!/bin/bash
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then echo "Node.js غير مثبت — نزّله من https://nodejs.org"; open https://nodejs.org; read -p "اضغط Enter للخروج"; exit 1; fi
[ -d node_modules/tiktok-live-connector ] || npm install
node server.js
