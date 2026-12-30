#!/usr/bin/env bash
# Every public page needs a self-referencing canonical tag, or Google reports
# "Duplicate without user-selected canonical" (e.g. /gunther/ vs /gunther/index.html).
# Some folders (boltyard/, npl/) are copied in from other repos, so a publish
# can silently drop the tag; this check catches that before deploy.
# 404.html and vault/ are deliberately left out (not meant to be indexed).
cd "$(dirname "$0")/.." || exit 1
fail=0
while IFS= read -r f; do
  rel=${f#./}
  case "$rel" in 404.html|vault/*|node_modules/*) continue ;; esac
  path=${rel%index.html}
  want="https://bnbaldwin.com/$path"
  if ! grep -q "<link rel=\"canonical\" href=\"$want\"" "$f"; then
    echo "::error file=$rel::missing or wrong canonical tag, expected $want"
    fail=1
  fi
done < <(find . -name '*.html' -not -path './.git/*' | sort)
[ $fail -eq 0 ] && echo "All pages have a correct canonical tag."
exit $fail
