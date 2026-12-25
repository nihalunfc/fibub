# Makes the tiny TIFF fixtures for tests/research2/microscopy-tiff.mjs. Run:
#   PYTHONPATH=/tmp/pylib-a python3 tests/fixtures/microscopy-tiff/make.py
# (pip install --target /tmp/pylib-a tifffile numpy imagecodecs). Pixel truth: val(c,z,t,y,x) below, repeated in the checks.
import numpy as np, tifffile, os, uuid
out = os.path.dirname(os.path.abspath(__file__))
P = lambda n: os.path.join(out, n)
H, W = 10, 12
def val(c, z, t, y, x): return 1000 * c + 300 * z + 90 * t + 12 * y + x
def vol(C, Z, T):  # axes TZCYX
    a = np.zeros((T, Z, C, H, W), np.uint16)
    for t in range(T):
        for z in range(Z):
            for c in range(C):
                a[t, z, c] = np.fromfunction(lambda y, x: val(c, z, t, y, x), (H, W))
    return a
v = vol(2, 3, 2)
meta = dict(axes='TZCYX', PhysicalSizeX=0.325, PhysicalSizeY=0.325, PhysicalSizeZ=1.5, PhysicalSizeXUnit='µm', PhysicalSizeYUnit='µm', PhysicalSizeZUnit='µm', TimeIncrement=2.5, TimeIncrementUnit='s', Channel={'Name': ['DAPI', 'GFP']})
# 1. OME-TIFF, one file, XYCZT (channel fastest), and the same with the planes stored XYTZC order
tifffile.imwrite(P('ome-czt.ome.tif'), v, ome=True, metadata=meta)
tifffile.imwrite(P('ome-tzc.ome.tif'), np.transpose(v, (2, 1, 0, 3, 4)), ome=True, metadata={**meta, 'axes': 'CZTYX'})
# 2. same data, nm units and ms time, LZW + predictor, BigTIFF
tifffile.imwrite(P('ome-big-lzw.ome.tf8'), v, ome=True, bigtiff=True, compression='lzw', predictor=True, metadata={**meta, 'PhysicalSizeX': 325, 'PhysicalSizeY': 325, 'PhysicalSizeXUnit': 'nm', 'PhysicalSizeYUnit': 'nm', 'PhysicalSizeZ': 1500, 'PhysicalSizeZUnit': 'nm', 'TimeIncrement': 2500, 'TimeIncrementUnit': 'ms'})
# 3. plain BigTIFF stacks, 3 pages of 16-bit, each compression; ImageJ-style pixel size
st = np.stack([np.fromfunction(lambda y, x, k=k: 500 * k + 12 * y + x, (H, W)).astype(np.uint16) for k in range(3)])
for name, comp, pred in [('big-raw', None, False), ('big-lzw', 'lzw', True), ('big-deflate', 'zlib', True), ('big-packbits', 'packbits', False)]:
    tifffile.imwrite(P(name + '.tif'), st, bigtiff=True, compression=comp, predictor=pred, resolution=(1 / 0.5, 1 / 0.5), resolutionunit='NONE', metadata=None)
tifffile.imwrite(P('classic-deflate-8.tif'), st, compression='zlib')
# 4. tiled BigTIFF, LZW with predictor (32 x 32 image in 16 x 16 tiles) and tiled classic Deflate
big = np.fromfunction(lambda y, x: 100 * (y // 16) + 7 * (x // 16) + y + x, (32, 32)).astype(np.uint16)
tifffile.imwrite(P('big-tiled-lzw.tif'), big, bigtiff=True, tile=(16, 16), compression='lzw', predictor=True)
tifffile.imwrite(P('tiled-deflate.tif'), big, tile=(16, 16), compression='zlib')
# 5. refused compressions
im8 = (np.arange(32 * 32).reshape(32, 32) % 251).astype(np.uint8)
tifffile.imwrite(P('refuse-jpeg.tif'), im8, compression='jpeg', tile=(16, 16))
tifffile.imwrite(P('refuse-jp2k.tif'), im8, compression='jpeg2000')
tifffile.imwrite(P('refuse-lerc.tif'), im8, compression='lerc')
# 6. pyramids: SubIFDs (OME style) and reduced-resolution pages in the main chain
pyr = np.fromfunction(lambda y, x: y * 3 + x, (32, 32)).astype(np.uint16)
with tifffile.TiffWriter(P('pyramid-subifd.tif'), bigtiff=True) as tw:
    tw.write(pyr, subifds=2); tw.write(pyr[::2, ::2], subfiletype=1); tw.write(pyr[::4, ::4], subfiletype=1)
with tifffile.TiffWriter(P('pyramid-chain.tif')) as tw:
    tw.write(pyr); tw.write(pyr[::2, ::2], subfiletype=1); tw.write(pyr[::4, ::4], subfiletype=1)
# 7. two series of different sizes in one OME-TIFF
with tifffile.TiffWriter(P('ome-two-series.ome.tif'), ome=True) as tw:
    tw.write(vol(1, 1, 2)[:, 0, 0].astype(np.uint16), metadata={'axes': 'TYX', 'Name': 'first'})
    tw.write(np.full((7, 9), 77, np.uint16), metadata={'axes': 'YX', 'Name': 'second'})
# 8. multi-file OME set: two single-channel files that name each other by UUID (hand-written OME-XML)
u = [str(uuid.uuid4()) for _ in range(2)]
def xml(me):
    tds = ''.join(f'<TiffData IFD="0" FirstC="{c}" PlaneCount="1"><UUID FileName="set-ch{c}.ome.tif">urn:uuid:{u[c]}</UUID></TiffData>' for c in range(2))
    return (f'<?xml version="1.0" encoding="UTF-8"?><OME xmlns="http://www.openmicroscopy.org/Schemas/OME/2016-06" UUID="urn:uuid:{u[me]}">'
            f'<Image ID="Image:0" Name="set"><Pixels ID="Pixels:0" DimensionOrder="XYZCT" Type="uint16" SizeX="{W}" SizeY="{H}" SizeZ="1" SizeC="2" SizeT="1" PhysicalSizeX="0.5" PhysicalSizeY="0.5" PhysicalSizeXUnit="&#181;m" PhysicalSizeYUnit="&#181;m">'
            f'<Channel ID="Channel:0:0" Name="Red &amp; co"/><Channel ID="Channel:0:1" Name="Far-red"/>{tds}</Pixels></Image></OME>')
for c in range(2):
    tifffile.imwrite(P(f'set-ch{c}.ome.tif'), vol(2, 1, 1)[0, 0, c], description=xml(c), metadata=None)
# 9. 12-bit style unsupported sample size and a 32-bit float OME-TIFF with colour-sample (RGB) pages
tifffile.imwrite(P('ome-float.ome.tif'), np.fromfunction(lambda y, x: y + x / 8, (H, W)).astype(np.float32), ome=True, metadata={'axes': 'YX', 'PhysicalSizeX': 2, 'PhysicalSizeXUnit': 'mm'})
# truth for reading back the files with the reference reader
for f in ['ome-czt.ome.tif', 'ome-tzc.ome.tif', 'ome-big-lzw.ome.tf8']:
    a = tifffile.imread(P(f)); print(f, a.shape, int(a.sum()))
for f in ['big-raw.tif', 'big-lzw.tif', 'big-deflate.tif', 'big-packbits.tif', 'big-tiled-lzw.tif', 'tiled-deflate.tif']:
    a = tifffile.imread(P(f)); print(f, a.shape, int(a.sum(dtype=np.int64)))
print(tifffile.TiffFile(P('big-raw.tif')).is_bigtiff)
