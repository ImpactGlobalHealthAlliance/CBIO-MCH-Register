#!/usr/bin/env python3
"""Puts src/geo_core.js, src/geo_mch.js, src/bound.js, src/lm.js, src/pages.js and src/tr.js into index.html between the two marker lines. Run after changing either file."""
import re,io
p="index.html";s=open(p,encoding="utf-8").read()
a="/* >>> src/geo (do not edit here; edit src/geo_core.js, src/geo_mch.js and src/pages.js, then run build.py) >>> */";b="/* <<< src/geo <<< */"
body=a+"\n"+open("src/geo_core.js",encoding="utf-8").read()+open("src/geo_mch.js",encoding="utf-8").read()+open("src/bound.js",encoding="utf-8").read()+open("src/lm.js",encoding="utf-8").read()+open("src/pages.js",encoding="utf-8").read()+open("src/tr.js",encoding="utf-8").read()+open("src/pulse.js",encoding="utf-8").read()+open("src/meet.js",encoding="utf-8").read()+open("src/consent.js",encoding="utf-8").read()+open("src/phone.js",encoding="utf-8").read()+open("src/contact.js",encoding="utf-8").read()+open("src/loc.js",encoding="utf-8").read()+open("src/self.js",encoding="utf-8").read()+open("src/visitq.js",encoding="utf-8").read()+open("src/zscroll.js",encoding="utf-8").read()+b
i,j=s.index(a),s.index(b)+len(b)
open(p,"w",encoding="utf-8").write(s[:i]+body+s[j:])
print("index.html rebuilt")
