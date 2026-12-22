#!/usr/bin/env python3
"""Fraunces, cut down to what the site uses (app/fonts/).

Source: the Google Fonts "latin" subset of Fraunces (4 axes), e.g. the files next/font/google
downloads. Usage: python3 -I scripts/fonts.py <fraunces-normal.woff2> <fraunces-italic.woff2>

Ranges match globals.css and monogram.tsx; values inside a range render exactly as before.
  normal: display (opsz 144, SOFT 40, WONK 0, wght 330), serif-text / lede (opsz 24-36, SOFT 50, wght 350)
  italic: display-italic (opsz 144, SOFT 100, WONK 1, wght 300), monogram (opsz 72, wght 350)
Using a new weight or axis value means widening these ranges and running this again.
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

def cut(src, out, limits):
    font = instancer.instantiateVariableFont(TTFont(src), limits)
    font.flavor = "woff2"
    font.save(out)

normal, italic = sys.argv[1:3]
cut(normal, "app/fonts/fraunces.woff2", {"wght": (300, 500), "opsz": (24, 144), "SOFT": (40, 50), "WONK": (0, 1)})
cut(italic, "app/fonts/fraunces-italic.woff2", {"wght": (300, 350), "opsz": (72, 144), "SOFT": 100, "WONK": 1})
