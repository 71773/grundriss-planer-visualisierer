#!/bin/bash
# Führt die Prüfungen der Vorversionen (V4.3–V4.7) gegen den aktuellen Build aus.
# Die Altskripte liegen lokal unter /home/claude/test; Pfade werden auf den aktuellen Build umgeschrieben.
set -u
R=$(cd "$(dirname "$0")/.." && pwd); T=/home/claude/test; W=/tmp/legacy; mkdir -p $W /home/claude/test/o48r
DBG="${DBGF:-$R/test-output/dbg.html}"; REL="${RELF:-$R/Grundriss-Planer Haus.html}"
cp "$REL" "/home/claude/plan/Grundriss-Planer Haus_cur.html"
for f in t16 t16b t16c t15_47 t14d_47 t12f_47 t13c_47 t5g_47 t11e_47; do
  sed -e "s#file:///home/claude/test/dbg47.html#file://$DBG#g; s#Grundriss-Planer%20Haus_V4.7.html#Grundriss-Planer%20Haus_cur.html#g; s#/home/claude/test/o47r/#/home/claude/test/o48r/#g; s#O='/home/claude/test/o47/'#O='/home/claude/test/o48r/'#; 0,/^from playwright.async_api import async_playwright$/s##from playwright.async_api import async_playwright\nimport sys;sys.path.insert(0,'$R/tests');import tabnav#" $T/$f.py > $W/$f.py
done
cp /home/claude/test/o47/projekt_v47.json /home/claude/test/o48r/ 2>/dev/null
cd $T && for f in "$@"; do echo "### $f"; timeout 600 python3 $W/$f.py 2>&1 | grep -v agent-proxy | tail -${TAILN:-40}; done
