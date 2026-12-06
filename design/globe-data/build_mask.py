import math, base64, json
import numpy as np
from PIL import Image, ImageDraw
from land import LAND, HOLES

def prep(poly):
    a = np.array(poly, dtype=float)
    return a, a[:,0].min(), a[:,0].max(), a[:,1].min(), a[:,1].max()

LANDP = [prep(p) for p in LAND]
HOLEP = [prep(p) for p in HOLES.values()]

def pip(x, y, a):
    # even-odd ray casting
    xs, ys = a[:,0], a[:,1]
    xj, yj = np.roll(xs, 1), np.roll(ys, 1)
    cond = ((ys > y) != (yj > y))
    with np.errstate(divide='ignore', invalid='ignore'):
        xint = (xj - xs) * (y - ys) / (yj - ys) + xs
    return np.count_nonzero(cond & (x < xint)) % 2 == 1

def inside_any(lon, lat, polys):
    for a, x0, x1, y0, y1 in polys:
        if lat < y0 or lat > y1: continue
        for L in (lon, lon + 360.0):
            if x0 <= L <= x1 and pip(L, lat, a):
                return True
    return False

def is_land(lon, lat):
    if lat < -68.0:  # Antarctica
        return True
    return inside_any(lon, lat, LANDP) and not inside_any(lon, lat, HOLEP)

N = 20000
GA = math.pi * (3 - math.sqrt(5))
bits = bytearray((N + 7) // 8)
pts = []
for i in range(N):
    z = 1 - (i + 0.5) * 2 / N
    r = math.sqrt(1 - z*z)
    th = i * GA
    x, y = r*math.cos(th), r*math.sin(th)
    lat = math.degrees(math.asin(z)); lon = math.degrees(math.atan2(y, x))
    if is_land(lon, lat):
        bits[i >> 3] |= 1 << (i & 7)
        pts.append((lon, lat))
b64 = base64.b64encode(bytes(bits)).decode()
open('land_bits.txt','w').write(b64)
print('land points', len(pts), 'of', N, 'b64 chars', len(b64))

# Check image 1: equirectangular plot of the land dots with an outline of the polygons
W, H = 1440, 720
img = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(img)
for lon, lat in pts:
    X = (lon + 180) / 360 * W; Y = (90 - lat) / 180 * H
    d.ellipse((X-2, Y-2, X+2, Y+2), fill=(107,15,28))
for poly in LAND + list(HOLES.values()):
    pl = [((lo + 180) / 360 * W, (90 - la) / 180 * H) for lo, la in poly]
    d.line(pl + [pl[0]], fill=(60,120,200), width=1)
img.save('check_equirect.png')

# Check image 2: orthographic view centred on Central Asia
def ortho(lam0, phi0, size=720, fn='check_ortho.png'):
    img = Image.new('RGB', (size, size), 'white'); d = ImageDraw.Draw(img)
    R = size*0.45; cx = cy = size/2
    d.ellipse((cx-R, cy-R, cx+R, cy+R), outline=(107,15,28))
    l0, p0 = math.radians(lam0), math.radians(phi0)
    for lon, lat in pts:
        l, p = math.radians(lon), math.radians(lat)
        x = math.cos(p)*math.sin(l-l0)
        y = math.cos(p0)*math.sin(p) - math.sin(p0)*math.cos(p)*math.cos(l-l0)
        z = math.sin(p0)*math.sin(p) + math.cos(p0)*math.cos(p)*math.cos(l-l0)
        if z <= 0: continue
        X, Y = cx + R*x, cy - R*y; rr = 1.2 + 1.6*z
        d.ellipse((X-rr, Y-rr, X+rr, Y+rr), fill=(107,15,28))
    img.save(fn)
ortho(66, 40)
ortho(20, 25, fn='check_ortho_west.png')
ortho(120, 20, fn='check_ortho_east.png')
