# NOTE: pylibCZIrw documents scale_x/y/z as micrometres but writes the number as given; the CZI format stores metres (as ZEN does),
# so the scales below are passed in metres.
# Makes the tiny CZI test files for tests/research2/microscopy-czi.mjs with pylibCZIrw (the C++ libCZI writer), and reads
# them back with czifile and pylibCZIrw to prove they are well formed. Run:
#   pip install --target /tmp/pylib-b numpy pylibCZIrw czifile
#   PYTHONPATH=/tmp/pylib-b python3 make-czi.py
import json, os, numpy as np
from pylibCZIrw import czi as pyczi
import czifile
here = os.path.dirname(os.path.abspath(__file__)); truth = {}
def f(c, z, t, x, y): return c * 4000 + z * 500 + t * 60 + x * 3 + y * 7
def make(name, planes, w, h, dtype, fn, comp=None, **meta):
    p = os.path.join(here, name)
    with pyczi.create_czi(p, exist_ok=True, compression_options=comp) as d:
        for (c, z, t) in planes:
            yy, xx = np.mgrid[0:h, 0:w]
            a = fn(c, z, t, xx, yy).astype(dtype)[..., None]
            d.write(a, plane={'C': c, 'Z': z, 'T': t})
        d.write_metadata(name, **meta)
    return p
# 1. 2 channels x 3 slices x 2 frames, 16-bit, calibrated, named
P = [(c, z, t) for t in range(2) for z in range(3) for c in range(2)]
make('cztm.czi', P, 12, 10, np.uint16, lambda c, z, t, x, y: f(c, z, t, x, y), channel_names={0: 'DAPI', 1: 'GFP'}, scale_x=0.25e-6, scale_y=0.25e-6, scale_z=0.5e-6)
# 2. one 8-bit plane
make('gray8.czi', [(0, 0, 0)], 9, 7, np.uint8, lambda c, z, t, x, y: (x * 11 + y * 5) % 256, scale_x=0.1e-6, scale_y=0.1e-6)
# 3. one float32 plane
make('float32.czi', [(0, 0, 0)], 8, 6, np.float32, lambda c, z, t, x, y: x * 0.5 + y * 1.25 - 3.0)
# 4. colour pictures: 8-bit (Bgr24) and 16-bit (Bgr48), data order is BGR
for nm, dt, k in (('bgr24.czi', np.uint8, 1), ('bgr48.czi', np.uint16, 200)):
    p = os.path.join(here, nm)
    with pyczi.create_czi(p, exist_ok=True) as d:
        yy, xx = np.mgrid[0:5, 0:6]
        R, G, B = (xx + 1) * k, (yy + 2) * k, (xx + yy + 3) * k
        a = np.stack([B, G, R], -1).astype(dt)  # memory order of a Bgr pixel: blue, green, red
        d.write(a, plane={'C': 0, 'Z': 0, 'T': 0}); d.write_metadata(nm, scale_x=1e-6, scale_y=1e-6)
# 5. mosaic: 2 x 2 tiles of 8 x 8 at (0,0), (8,0), (0,8), (8,8)
p = os.path.join(here, 'mosaic.czi')
with pyczi.create_czi(p, exist_ok=True) as d:
    for i, (x0, y0) in enumerate([(0, 0), (8, 0), (0, 8), (8, 8)]):
        d.write((np.full((8, 8, 1), 100 * (i + 1)) + np.arange(8)[None, :, None]).astype(np.uint16), location=(x0, y0), plane={'C': 0, 'Z': 0, 'T': 0})
    d.write_metadata('mosaic', scale_x=0.5e-6, scale_y=0.5e-6)
# 6. two scenes, 6 x 6 each, the second shifted far right
p = os.path.join(here, 'scenes.czi')
with pyczi.create_czi(p, exist_ok=True) as d:
    d.write(np.full((6, 6, 1), 11, np.uint16), location=(0, 0), plane={'C': 0, 'Z': 0, 'T': 0}, scene=0)
    d.write(np.full((6, 6, 1), 22, np.uint16), location=(100, 0), plane={'C': 0, 'Z': 0, 'T': 0}, scene=1)
    d.write_metadata('scenes', scale_x=1e-6, scale_y=1e-6)
# 7. compressed files (refused by the reader)
for nm, opt in (('zstd0.czi', 'zstd0:ExplicitLevel=1'), ('zstd1.czi', 'zstd1:ExplicitLevel=1;PreProcess=HiLoByteUnpack')):
    make(nm, [(0, 0, 0)], 16, 16, np.uint16, lambda c, z, t, x, y: x * 7 + y, comp=opt, scale_x=1e-6, scale_y=1e-6)
# ---- read back with two independent readers and compare the pixels with the formula ----
def check(fn, expect):
    p = os.path.join(here, fn)
    a = czifile.imread(p); b = czifile.CziFile(p)
    with pyczi.open_czi(p) as r:
        bb = r.total_bounding_box
        for (c, z, t), e in expect.items():
            got = r.read(plane={'C': c, 'Z': z, 'T': t})[..., 0]
            assert np.array_equal(got, e), (fn, c, z, t)
    print(fn, 'czifile shape', a.shape, a.dtype, '| pylibCZIrw pixels match the formula')
yy, xx = np.mgrid[0:10, 0:12]
check('cztm.czi', {(c, z, t): f(c, z, t, xx, yy) for c in range(2) for z in range(3) for t in range(2)})
for fn in ('gray8.czi', 'float32.czi', 'mosaic.czi', 'scenes.czi', 'zstd0.czi', 'zstd1.czi', 'bgr24.czi', 'bgr48.czi'):
    a = czifile.imread(os.path.join(here, fn)); print(fn, 'czifile shape', a.shape, a.dtype)
