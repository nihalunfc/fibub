# Makes tests/research2/image-deconvolution-3d.ref.json and the two small TIFF fixtures for the 3-D deconvolution checks.
# Everything is computed with numpy / scipy (numpy.fft.fftn, scipy.ndimage.convolve, scipy.special.j0/j1, scipy.integrate.quad); tifffile writes
# and reads the TIFFs. Run: PYTHONPATH=/tmp/pylib-b python3 tests/research2/image-deconvolution-3d.ref.py   (from the repo root)
import json, numpy as np, scipy.ndimage as ndi, scipy.special as sp, scipy.integrate as si, tifffile
rng = np.random.default_rng(3)
out = {}
def flat(a): return [float(x) for x in np.asarray(a, dtype=np.float64).ravel()]
# 1. 3-D FFT (x fastest in JS = last axis in numpy)
a = rng.normal(size=(4, 4, 8)); b = rng.normal(size=(4, 4, 8)); F = np.fft.fftn(a + 1j * b)
out['fft'] = {'D': 4, 'H': 4, 'W': 8, 're': flat(a), 'im': flat(b), 'Fre': flat(F.real), 'Fim': flat(F.imag)}
# 2. convolution with an asymmetric PSF, mirrored edges (scipy.ndimage), 6 x 7 x 5 volume (x, y, z)
v = rng.random((5, 7, 6)) * 100; p = rng.random((3, 3, 5)); p /= p.sum()
out['conv'] = {'w': 6, 'h': 7, 'd': 5, 'v': flat(v), 'pw': 5, 'ph': 3, 'pd': 3, 'p': flat(p), 'ref': flat(ndi.convolve(v, p, mode='mirror'))}
# 3. Gaussian PSF with separate xy and z sigma
def gpsf(sxy, sz):
    Rx = max(1, min(40, int(np.ceil(4 * sxy)))); Rz = max(1, min(40, int(np.ceil(4 * sz))))
    z, y, x = np.mgrid[-Rz:Rz + 1, -Rx:Rx + 1, -Rx:Rx + 1]
    g = np.exp(-(x * x + y * y) / (2 * sxy ** 2) - z * z / (2 * sz ** 2)); return g / g.sum()
g = gpsf(1.3, 0.8); out['gauss'] = {'sxy': 1.3, 'sz': 0.8, 'w': g.shape[2], 'd': g.shape[0], 'data': flat(g)}
# 4. Bessel J0 and the Born-Wolf integral
xs = [0, 0.5, 1.7, 2.404825557695773, 5, 7.9, 8.1, 15.3, 30.2, -4.4]
out['j0'] = [[x, float(sp.j0(x))] for x in xs]
def bw(v_, u_):
    re = si.quad(lambda r: sp.j0(v_ * r) * np.cos(u_ * r * r / 2) * r, 0, 1, limit=200)[0]
    im = -si.quad(lambda r: sp.j0(v_ * r) * np.sin(u_ * r * r / 2) * r, 0, 1, limit=200)[0]
    return float((2 * re) ** 2 + (2 * im) ** 2)
out['bw'] = [[vv, uu, bw(vv, uu)] for vv, uu in [(0, 0), (0, 3), (0, 12.566370614359172), (2.5, 0), (2.5, 4), (6, 7.5), (11.3, -9), (20, 14), (4, 25)]]
out['airy'] = [[vv, float((2 * sp.j1(vv) / vv) ** 2)] for vv in [0.7, 2.5, 3.8317, 5.1, 9.3]]
# 5. Richardson-Lucy, Wiener, Tikhonov on a small anisotropic stack, numpy with the same mirrored padding and FFTs
def nextp(n): return 1 << int(np.ceil(np.log2(n)))
def frame(shape, psf):
    d, h, w = shape; W, H, D = nextp(w + psf.shape[2]), nextp(h + psf.shape[1]), nextp(d + psf.shape[0])
    oz, oy, ox = (D - d) // 2, (H - h) // 2, (W - w) // 2; return (D, H, W), (oz, oy, ox)
def pad(x, fr):
    (D, H, W), (oz, oy, ox) = fr; d, h, w = x.shape
    return np.pad(x, ((oz, D - d - oz), (oy, H - h - oy), (ox, W - w - ox)), mode='reflect')
def crop(x, fr, shape):
    (oz, oy, ox) = fr[1]; d, h, w = shape; return x[oz:oz + d, oy:oy + h, ox:ox + w]
def otf(psf, fr):
    D, H, W = fr[0]; o = np.zeros((D, H, W)); R = [(s - 1) // 2 for s in psf.shape]
    for z in range(psf.shape[0]):
        for y in range(psf.shape[1]):
            for x in range(psf.shape[2]): o[(z - R[0]) % D, (y - R[1]) % H, (x - R[2]) % W] += psf[z, y, x]
    return np.fft.fftn(o)
def rl(vol, psf, iters, tv=0.0, s=1.0):
    fr = frame(vol.shape, psf); Hh = otf(psf, fr); d = np.maximum(pad(vol, fr), 0); dmax = d.max(); u = np.maximum(d, 1e-6 * dmax)
    for _ in range(iters):
        est = np.fft.ifftn(np.fft.fftn(u) * Hh).real; ratio = d / np.maximum(est, 1e-12 * dmax)
        corr = np.fft.ifftn(np.fft.fftn(ratio) * np.conj(Hh)).real
        if tv > 0:
            gx = np.roll(u, -1, 2) - u; gy = np.roll(u, -1, 1) - u; gz = s * (np.roll(u, -1, 0) - u); m = np.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9 * dmax
            px, py, pz = gx / m, gy / m, gz / m
            div = px - np.roll(px, 1, 2) + py - np.roll(py, 1, 1) + s * (pz - np.roll(pz, 1, 0)); u = u * corr / np.maximum(0.2, 1 - tv * div)
        else: u = u * corr
    return crop(u, fr, vol.shape)
def wien(vol, psf, K):
    fr = frame(vol.shape, psf); Hh = otf(psf, fr); G = np.fft.fftn(pad(vol, fr)); return crop(np.fft.ifftn(np.conj(Hh) * G / (np.abs(Hh) ** 2 + K)).real, fr, vol.shape)
def tik(vol, psf, lam, zs):
    fr = frame(vol.shape, psf); Hh = otf(psf, fr); G = np.fft.fftn(pad(vol, fr)); D, H, W = fr[0]
    z, y, x = np.meshgrid(np.arange(D), np.arange(H), np.arange(W), indexing='ij')
    L = 2 * np.cos(2 * np.pi * x / W) + 2 * np.cos(2 * np.pi * y / H) - 4 + zs * zs * (2 * np.cos(2 * np.pi * z / D) - 2)
    return crop(np.fft.ifftn(np.conj(Hh) * G / (np.abs(Hh) ** 2 + lam * L * L)).real, fr, vol.shape)
sv = ndi.gaussian_filter(rng.random((6, 9, 10)) * 100, 1.0) + 5 + rng.random((6, 9, 10)) * 3; sp3 = gpsf(1.0, 0.7)
out['solve'] = {'w': 10, 'h': 9, 'd': 6, 'v': flat(sv), 'sxy': 1.0, 'sz': 0.7, 'rl6': flat(rl(sv, sp3, 6)), 'rltv': flat(rl(sv, sp3, 6, 0.01, 2.5)), 'zs': 2.5,
                'wiener': flat(wien(sv, sp3, 0.02)), 'tik': flat(tik(sv, sp3, 0.05, 3.0)), 'tikzs': 3.0}
# 6. MIP and slices
m = rng.random((4, 5, 6)); out['views'] = {'w': 6, 'h': 5, 'd': 4, 'v': flat(m), 'mipz': flat(m.max(0)), 'mipy': flat(m.max(1)), 'mipx': flat(m.max(2)), 'sy': flat(m[:, 2, :]), 'sx': flat(m[:, :, 3])}
# 7. TIFF fixtures: an ImageJ stack with z spacing and pixel size, and a plain multi-page stack
st = (rng.random((5, 12, 14)) * 3000).astype(np.uint16)
tifffile.imwrite('tests/fixtures/dec3d-imagej.tif', st, imagej=True, metadata={'axes': 'ZYX', 'spacing': 0.25, 'unit': 'micron'}, resolution=(1 / 0.065, 1 / 0.065))
tifffile.imwrite('tests/fixtures/dec3d-plain.tif', st[:4].astype(np.float32) * 0.5, photometric='minisblack')
hs = (rng.random((2, 3, 2, 5, 6)) * 900).astype(np.uint16)  # t, z, c, y, x
tifffile.imwrite('tests/fixtures/dec3d-hyper.tif', hs, imagej=True, metadata={'axes': 'TZCYX', 'spacing': 0.5, 'unit': 'micron'})
out['hyper'] = {'v': flat(hs)}
out['tif'] = {'ij': flat(st), 'plain': flat(st[:4].astype(np.float32) * 0.5)}
open('tests/research2/image-deconvolution-3d.ref.json', 'w').write(json.dumps(out))
print('ok')
