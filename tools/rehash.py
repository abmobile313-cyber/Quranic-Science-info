#!/usr/bin/env python3
"""Recompute the ?v=<hash> cache-busting query on every local script tag in index.html (run after editing any js file)."""
import hashlib, re, sys
p = 'index.html'
s = open(p, encoding='utf8').read()
def h(path): return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:8]
def fix(m):
    path = m.group(1)
    try: v = h(path.lstrip('/'))
    except FileNotFoundError: return m.group(0)
    return '<script src="%s?v=%s"' % (path, v)
s2 = re.sub(r'<script src="(/(?:js/[\w.-]+|qs-[\w.-]+)\.js)\?v=[\w]+"', fix, s)
print('changed' if s2 != s else 'unchanged')
open(p, 'w', encoding='utf8').write(s2)
