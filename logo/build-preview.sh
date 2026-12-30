#!/bin/sh
# usage: build-preview.sh out.html a.svg b.svg ...
out=$1; shift
{
echo '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Logo preview</title><style>
body{margin:0;padding:16px;font:13px Inter,system-ui,sans-serif;background:#fff;color:#111}
.row{display:flex;align-items:center;gap:20px;padding:12px 0;border-bottom:1px solid #eee}.row b{width:120px}
.m svg{display:block}.dark,.violet{padding:10px;border-radius:8px;display:flex;gap:12px;align-items:center}
.dark{background:#0F172A}.violet{background:#7C3AED}.dark svg g,.violet svg g{fill:#fff}.blur{filter:blur(2.5px)}
</style></head><body>'
for f in "$@"; do
  s=$(tr -d '\n' < "$f")
  echo "<div class=row><b>$f</b>"
  for w in 160 64 32 16; do echo "<span class=m style=width:${w}px>$(echo "$s" | sed "s/<svg /<svg width=\"$w\" height=\"$w\" /")</span>"; done
  echo "<div class=dark>$(echo "$s" | sed 's/<svg /<svg width="64" height="64" /')$(echo "$s" | sed 's/<svg /<svg width="24" height="24" /')</div>"
  echo "<div class=violet>$(echo "$s" | sed 's/<svg /<svg width="64" height="64" /')</div>"
  echo "<span class=blur>$(echo "$s" | sed 's/<svg /<svg width="64" height="64" /')</span></div>"
done
echo '</body></html>'
} > "$out"
