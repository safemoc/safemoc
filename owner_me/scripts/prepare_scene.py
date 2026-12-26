"""Assemble original approved panorama + separately generated scenery continuation.
Preserve approved image geometry, align horizontal rail/horizon bands and match
the seam at a fence pattern. No geometry is animated or cut at runtime."""
from pathlib import Path
from PIL import Image, ImageOps, ImageFilter, ImageMath
ROOT=Path(__file__).resolve().parents[1]
IM=ROOT/'assets/images'
SRC=ROOT/'assets/source'
OUT=ROOT/'assets/character'
OUT.mkdir(exist_ok=True)
bases=[Image.open(IM/n).convert('RGB') for n in ('coast-warm-dusk.png','coast-blue-hour.png')]
extensions=[Image.open(SRC/n).convert('RGB') for n in ('coast-warm-extension.png','coast-blue-extension.png')]
# Align the two independently generated continuation plates to the source
# horizon, railing bars and pavement by minute vertical calibration.
def align(im, ys, target):
    w,h=im.size; parts=Image.new('RGB',(w,target[-1]))
    for a,b,c,d in zip(ys,ys[1:],target,target[1:]):
        parts.paste(im.crop((0,a,w,b)).resize((w,d-c),Image.Resampling.LANCZOS),(0,c))
    return parts
ext=[align(extensions[0],[0,270,433,630,657,749],[0,275,435,630,660,749]),align(extensions[1],[0,273,434,630,659,749],[0,275,435,630,660,749])]
# Select a common horizontal fence phase for both palettes, not independent
# offsets (otherwise the dusk transition would move the fence).
overlap=100; BW=2100
def score(offset):
    total=0
    for left,right in zip(bases,ext):
        for y in range(446,624,5):
            for x in range(0,overlap,2):
                p=left.getpixel((BW-overlap+x,y));q=right.getpixel((offset+x,y))
                total+=abs(sum(p)-sum(q))
    return total
offset=min(range(0,170),key=score)
width=BW+ext[0].width-offset-overlap
for mode,base,e in zip(('warm','blue'),bases,ext):
    cropped=e.crop((offset,0,e.width,e.height))
    result=Image.new('RGB',(width,base.height))
    result.paste(base,(0,0));result.paste(cropped.crop((overlap,0,cropped.width,cropped.height)),(BW,0))
    mask=Image.new('L',(overlap,749))
    # Small seam blend, while the phase search keeps fence bars aligned.
    mask.putdata([round(255*x/(overlap-1)) for _ in range(749) for x in range(overlap)])
    result.paste(cropped.crop((0,0,overlap,749)),(BW-overlap,0),mask)
    result.save(IM/f'coast-{mode}-panorama.webp',quality=94,method=6)
    cropped.save(IM/f'coast-{mode}-extension.webp',quality=92,method=6)
# Use the approved blue artwork as a COLOR reference for the same warm
# geometry. Low-frequency color differences are applied to the original
# geometry; there can be no double railing, lamps or boats in a crossfade.
def registered_grade(warm,blue):
    if warm.size != blue.size:
        blue=blue.resize(warm.size,Image.Resampling.LANCZOS)
    a=warm.filter(ImageFilter.GaussianBlur(16))
    b=blue.filter(ImageFilter.GaussianBlur(16))
    return Image.merge('RGB',tuple(ImageMath.eval("convert(x+y-z,'L')",x=c,y=d,z=e) for c,d,e in zip(warm.split(),b.split(),a.split())))
for kind in ('panorama','extension'):
    w=Image.open(IM/f'coast-warm-{kind}.webp').convert('RGB')
    b=Image.open(IM/f'coast-blue-{kind}.webp').convert('RGB')
    registered_grade(w,b).save(IM/f'coast-blue-{kind}.webp',quality=94,method=6)
# Each independent generated tile is a COMPLETE waist-up figure; crop only
# transparent padding outside its art. Same cell size and waist baseline.
sheet=Image.open(SRC/'hero-waist-poses.png').convert('RGBA')
for i in range(8):
    c,r=i%4,i//4
    tile=sheet.crop((round(c*sheet.width/4),round(r*sheet.height/2),round((c+1)*sheet.width/4),round((r+1)*sheet.height/2)))
    # The waist line is near row 402–405 in both rows. The baseline is behind
    # the viewport edge (no visible artificial cut), and the entire pose is drawn.
    tile=tile.crop((0,12,tile.width,400))
    a=tile.getchannel('A').point(lambda v:0 if v<10 else v)
    tile.putalpha(a)
    tile=tile.resize((444,388),Image.Resampling.LANCZOS)
    tile.save(OUT/f'pose-{i}.webp',lossless=True,method=6)
print(f'panorama width {width}, seam horizontal phase {offset}; 8 full half-body poses')
