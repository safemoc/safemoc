"""Normalize complete waist-up image-generated cels to a shared body anchor.

Run from any cwd; writes only the added pose-8 ... pose-22 sprites.
Source sheets: hero-gesture-turn.png (4 × 3) and hero-gesture-back.png (4 × 2).
Coordinates below were inspected against the individual drawings.
"""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT/'assets'/'source'
OUT = ROOT/'assets'/'character'
OUT.mkdir(exist_ok=True)
sheets = {
    "turn": (Image.open(BASE/'hero-gesture-turn.png').convert('RGBA'), 3),
    "back": (Image.open(BASE/'hero-gesture-back.png').convert('RGBA'), 2),
}
# Source cell and its waist anchor, expressed in source-cell pixels.
cels = [
    ("turn",0,0,264), ("turn",0,1,266), ("turn",0,2,267), ("turn",0,3,257),
    ("turn",1,0,256), ("back",0,0,278), ("back",0,1,286),
    ("back",0,2,286), ("back",0,3,283), ("back",1,0,286), ("back",1,1,284),
    ("back",1,2,294), ("back",1,3,298), ("turn",2,0,250), ("turn",2,2,270),
]
for n,(src,row,col,anchor) in enumerate(cels,start=8):
    src, rows = sheets[src]
    cell = src.crop((round(src.width*col/4),round(src.height*row/rows),
                     round(src.width*(col+1)/4),round(src.height*(row+1)/rows)))
    # The alpha threshold describes the visual extent; a 2px margin
    # preserves the original antialiased contours of the complete pose.
    l,t,r,b = cell.getchannel('A').point(lambda x:255 if x>=128 else 0).getbbox()
    scale = 368/(b-t)
    crop_box=(max(0,l-2),max(0,t-2),min(cell.width,r+2),min(cell.height,b+2))
    fragment = cell.crop(crop_box)
    fragment = fragment.resize((round(fragment.width*scale),round(fragment.height*scale)),Image.Resampling.LANCZOS)
    # Wide transparent frame permits hair to trail either way without
    # shifting the waist anchor or clipping the silhouette on a turn.
    x=round(336-(anchor-crop_box[0])*scale)
    y=round(18-(t-crop_box[1])*scale)
    canvas = Image.new('RGBA',(672,388))
    assert x>=0 and x+fragment.width<=672 and y>=0, (n,x,y,fragment.size)
    canvas.alpha_composite(fragment,(x,y))
    canvas.save(OUT/f'pose-{n}.webp','WEBP',quality=94,method=6,exact=True)
    print(n,canvas.getchannel('A').getbbox(),(336,18,386))
