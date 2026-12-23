"""Builds the pixel font for the 1984 easter egg: uvx --from 'fonttools[woff]' python scripts/pixel-font.py

Each letter is drawn below, one character per pixel. Rows run down from the cap height; the
baseline sits under the eighth row. Bold is the same letter smeared one pixel to the right,
which is how screens did it at the time.
"""

from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

OUT = Path(__file__).parent.parent / "src/assets/fonts"
UNIT = 100
ART = """
A ..x../..x../.x.x./.x.x./.x.x./xxxxx/x...x/x...x
B xxxx./x...x/x...x/xxxx./x...x/x...x/x...x/xxxx.
C .xxx./x...x/x..../x..../x..../x..../x...x/.xxx.
D xxxx./x...x/x...x/x...x/x...x/x...x/x...x/xxxx.
E xxxxx/x..../x..../xxxx./x..../x..../x..../xxxxx
F xxxxx/x..../x..../xxxx./x..../x..../x..../x....
G .xxx./x...x/x..../x..../x.xxx/x...x/x...x/.xxx.
H x...x/x...x/x...x/xxxxx/x...x/x...x/x...x/x...x
I x/x/x/x/x/x/x/x
J ...x/...x/...x/...x/...x/...x/x..x/.xx.
K x...x/x..x./x.x../xx.../xx.../x.x../x..x./x...x
L x.../x.../x.../x.../x.../x.../x.../xxxx
M x.....x/xx...xx/x.x.x.x/x.x.x.x/x..x..x/x..x..x/x.....x/x.....x
N x....x/xx...x/xx...x/x.x..x/x..x.x/x...xx/x...xx/x....x
O .xxx./x...x/x...x/x...x/x...x/x...x/x...x/.xxx.
P xxxx./x...x/x...x/x...x/xxxx./x..../x..../x....
Q .xxx./x...x/x...x/x...x/x...x/x...x/x...x/.xxx./...xx
R xxxx./x...x/x...x/x...x/xxxx./x.x../x..x./x...x
S .xxx./x...x/x..../.xx../...x./....x/x...x/.xxx.
T xxxxx/..x../..x../..x../..x../..x../..x../..x..
U x...x/x...x/x...x/x...x/x...x/x...x/x...x/.xxx.
V x...x/x...x/x...x/.x.x./.x.x./.x.x./..x../..x..
W x..x..x/x..x..x/x..x..x/x..x..x/x.x.x.x/.x...x./.x...x./.x...x.
X x...x/x...x/.x.x./..x../..x../.x.x./x...x/x...x
Y x...x/x...x/.x.x./.x.x./..x../..x../..x../..x..
Z xxxxx/....x/...x./..x../..x../.x.../x..../xxxxx
a ///.xxx./....x/.xxxx/x...x/x...x/.xxxx
b x..../x..../x..../x.xx./xx..x/x...x/x...x/xxxx.
c ///.xxx/x.../x.../x.../.xxx
d ....x/....x/....x/.xx.x/x..xx/x...x/x...x/.xxxx
e ///.xxx./x...x/xxxxx/x..../.xxx.
f ..xx/.x../.x../xxx./.x../.x../.x../.x..
g ///.xxxx/x...x/x...x/x...x/.xxxx/....x/.xxx.
h x..../x..../x..../x.xx./xx..x/x...x/x...x/x...x
i /x//x/x/x/x/x
j /..x//..x/..x/..x/..x/..x/..x/xx.
k x.../x.../x.../x..x/x.x./xx../x.x./x..x
l x/x/x/x/x/x/x/x
m ///xxx.xx./x..x..x/x..x..x/x..x..x/x..x..x
n ///x.xx./xx..x/x...x/x...x/x...x
o ///.xxx./x...x/x...x/x...x/.xxx.
p ///xxxx./x...x/x...x/x...x/xxxx./x..../x....
q ///.xxxx/x...x/x...x/x...x/.xxxx/....x/....x
r ///x.xx/xx../x.../x.../x...
s ///.xxx/x.../.xx./...x/xxx.
t /.x../.x../xxx./.x../.x../.x../..xx
u ///x...x/x...x/x...x/x..xx/.xx.x
v ///x...x/x...x/.x.x./.x.x./..x..
w ///x..x..x/x..x..x/x..x..x/.x.x.x./.x...x.
x ///x...x/.x.x./..x../.x.x./x...x
y ///x...x/x...x/x...x/x..xx/.xx.x/....x/.xxx.
z ///xxxx/...x/.xx./x.../xxxx
0 .xxx./x...x/x..xx/x.x.x/xx..x/x...x/x...x/.xxx.
1 .x/xx/.x/.x/.x/.x/.x/.x
2 .xxx./x...x/....x/...x./..x../.x.../x..../xxxxx
3 .xxx./x...x/....x/..xx./....x/....x/x...x/.xxx.
4 ...x./..xx./.x.x./x..x./xxxxx/...x./...x./...x.
5 xxxxx/x..../x..../xxxx./....x/....x/x...x/.xxx.
6 ..xx./.x.../x..../xxxx./x...x/x...x/x...x/.xxx.
7 xxxxx/....x/...x./...x./..x../..x../.x.../.x...
8 .xxx./x...x/x...x/.xxx./x...x/x...x/x...x/.xxx.
9 .xxx./x...x/x...x/x...x/.xxxx/....x/...x./.xx..
. ///////x
, ///////.x/.x/x.
: ////x///x
; ////.x///.x/.x/x.
! x/x/x/x/x/x//x
? .xxx./x...x/....x/...x./..x../..x..//..x..
' x/x/x
" x.x/x.x/x.x
- ////xxxx
– ////xxxxx
— ////xxxxxxxx
( ..x/.x./x../x../x../x../x../.x./..x
) x../.x./..x/..x/..x/..x/..x/.x./x..
/ ....x/....x/...x./...x./..x../..x../.x.../x....
+ //..x../..x../xxxxx/..x../..x..
= ///xxxxx//xxxxx
& .xx.../x..x../x..x../.xx.../x.x..x/x..xx./x..xx./.xx..x
@ .xxxxx./x.....x/x..xx.x/x.x.x.x/x.x.x.x/x..xxx./x....../.xxxxx.
# .x.x./.x.x./xxxxx/.x.x./.x.x./xxxxx/.x.x./.x.x.
% .xx..x/x..x.x/.xx.x./...x../..x.xx/.x.x..x/x..x..x/x...xx.
* /..x../x.x.x/.xxx./x.x.x/..x..
_ ////////xxxxx
’ .x/.x/x.
‘ .x/x./x.
“ .x..x/x..x./x..x.
” .x..x/.x..x/x..x.
… ///////x..x..x
• ///.xx./xxxx/xxxx/.xx.
π ///xxxxxx/.x..x./.x..x./.x..x./x...xx
"""


def glyph(rows, bold):
    pen = TTGlyphPen(None)
    ink = {(x, y) for y, row in enumerate(rows) for x, dot in enumerate(row) if dot == "x"}
    if bold:
        ink |= {(x + 1, y) for x, y in ink}
    for y in range(len(rows)):
        x = 0
        while x < 12:
            if (x, y) not in ink:
                x += 1
                continue
            start = x
            while (x, y) in ink:
                x += 1
            left, right, top = (start + 1) * UNIT, (x + 1) * UNIT, (8 - y) * UNIT
            pen.moveTo((left, top - UNIT))
            pen.lineTo((left, top))
            pen.lineTo((right, top))
            pen.lineTo((right, top - UNIT))
            pen.closePath()
    return pen.glyph(), (max(map(len, rows)) + 1 + bold) * UNIT


for style, bold in (("Regular", False), ("Bold", True)):
    drawn = {".notdef": glyph(["xxx"] * 8, bold), "space": (TTGlyphPen(None).glyph(), (3 + bold) * UNIT)}
    codes = {32: "space", 160: "space"}
    for line in ART.strip().splitlines():
        name = f"u{ord(line[0]):04X}"
        drawn[name] = glyph(line[2:].split("/"), bold)
        codes[ord(line[0])] = name
    font = FontBuilder(12 * UNIT, isTTF=True)
    font.setupGlyphOrder(list(drawn))
    font.setupCharacterMap(codes)
    font.setupGlyf({name: shape for name, (shape, _) in drawn.items()})
    font.setupHorizontalMetrics({name: (width, UNIT) for name, (_, width) in drawn.items()})
    font.setupHorizontalHeader(ascent=9 * UNIT, descent=-3 * UNIT)
    font.setupNameTable({"familyName": "Charlie 1984", "styleName": style})
    font.setupOS2(sTypoAscender=9 * UNIT, sTypoDescender=-3 * UNIT, usWinAscent=9 * UNIT, usWinDescent=3 * UNIT, usWeightClass=700 if bold else 400)
    font.setupPost()
    font.font.flavor = "woff2"
    font.save(OUT / f"charlie-1984-{style.lower()}.woff2")
