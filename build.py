#!/usr/bin/env python3
"""Build dist/tcc.js and dist/tcc.css from src/ (files joined in name order) and print the SRI hashes.

Usage: python3 build.py VERSION   e.g. python3 build.py 1.0.1
No dependencies: the bundle is the source files concatenated, unminified (jsDelivr gzips it).
"""
import base64, glob, hashlib, json, os, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
version = sys.argv[1] if len(sys.argv) > 1 else 'dev'
banner = '/*! TCC site bundle v%s, github.com/thecolorcompanyeurope/tcc-site. Built from src/; do not edit dist/ by hand. */\n' % version

def build(kind, sep):
    files = sorted(glob.glob(os.path.join(ROOT, 'src', kind, '*.' + kind)))
    out = banner
    for f in files:
        out += '\n/* ---- %s ---- */\n' % os.path.relpath(f, ROOT) + open(f, encoding='utf-8').read().rstrip('\n') + sep
    path = os.path.join(ROOT, 'dist', 'tcc.' + kind)
    data = out.encode('utf-8')
    open(path, 'wb').write(data)
    return {'file': 'dist/tcc.' + kind, 'bytes': len(data), 'sri': 'sha384-' + base64.b64encode(hashlib.sha384(data).digest()).decode()}

result = {'version': version, 'js': build('js', ';\n'), 'css': build('css', '\n')}
open(os.path.join(ROOT, 'dist', 'integrity.json'), 'w').write(json.dumps(result, indent=2) + '\n')
print(json.dumps(result, indent=2))
