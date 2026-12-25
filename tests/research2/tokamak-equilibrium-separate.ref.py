# Independent check for the separate p'(psi) / FF'(psi) shapes and the up-down asymmetric Miller boundary.
# Written without reading the TypeScript solver's code paths: its own Miller boundary (upper and lower halves), its own point-in-polygon grid,
# Shortley-Weller finite differences with a direct sparse solve (scipy spsolve, not SOR) and its own Picard loop.
#   Delta* psi = -mu0 R^2 p'(psi) - F F'(psi) = lambda [ beta0 (R/R0)^2 gp(x) + (1 - beta0) gF(x) ],  x = psi_n = 1 - psi/psi_axis
# Writes tokamak-equilibrium-separate.ref.json. Run: python3 tests/research2/tokamak-equilibrium-separate.ref.py
import json, math
import numpy as np
from scipy.sparse import lil_matrix
from scipy.sparse.linalg import spsolve
from scipy.integrate import quad

MU0 = 4e-7 * math.pi

def miller(R0, a, kU, kL, dU, dL, n=720):
    """Miller boundary: upper half theta in [0, pi], lower half (pi, 2 pi)"""
    pts = []
    for i in range(n):
        th = 2 * math.pi * i / n
        up = th <= math.pi
        d = math.asin(max(-0.99, min(0.99, dU if up else dL)))
        k = kU if up else kL
        pts.append((R0 + a * math.cos(th + d * math.sin(th)), k * a * math.sin(th)))
    return np.array(pts)

def inside_poly(P, x, y):
    c = False; n = len(P); j = n - 1
    for i in range(n):
        xi, yi = P[i]; xj, yj = P[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: c = not c
        j = i
    return c

def g_of(x, spec):
    x = min(1.0, max(0.0, x))
    if 'poly' in spec:
        pk = max(np.polyval(spec['poly'][::-1], np.linspace(0, 1, 201)))
        return np.polyval(spec['poly'][::-1], x) / pk
    a, g = spec['alpha'], spec['gamma']
    if x >= 1: return 1.0 if g == 0 else 0.0
    if x <= 0: return 1.0
    return (1 - x ** a) ** g

def tail(x, spec): return quad(lambda t: g_of(t, spec), x, 1, epsabs=1e-13, epsrel=1e-13)[0] if x < 1 else 0.0

def solve(P, R0, Ip, B0, beta0, specP, specF, cells=40, picard=40):
    rmin, rmax = P[:, 0].min(), P[:, 0].max(); zmin, zmax = P[:, 1].min(), P[:, 1].max()
    h = (rmax - rmin) / cells; nr = cells + 3; nz = math.ceil((zmax - zmin) / h) + 3
    R = rmin + (np.arange(nr) - 1) * h; zc = 0.5 * (zmin + zmax); Z = zc + (np.arange(nz) - (nz - 1) / 2) * h
    ins = np.zeros((nz, nr), bool)
    for j in range(nz):
        for i in range(nr): ins[j, i] = inside_poly(P, R[i], Z[j])
    def cut(r, z, dr, dz):
        lo, hi = 0.0, 1.0
        for _ in range(30):
            m = 0.5 * (lo + hi)
            if inside_poly(P, r + m * dr, z + m * dz): lo = m
            else: hi = m
        return max(0.02, 0.5 * (lo + hi))
    idx = -np.ones((nz, nr), int); k = 0
    for j in range(nz):
        for i in range(nr):
            if ins[j, i]: idx[j, i] = k; k += 1
    N = k
    A = lil_matrix((N, N))
    for j in range(nz):
        for i in range(nr):
            if not ins[j, i]: continue
            fe = 1 if ins[j, i + 1] else cut(R[i], Z[j], h, 0); fw = 1 if ins[j, i - 1] else cut(R[i], Z[j], -h, 0)
            fn = 1 if ins[j + 1, i] else cut(R[i], Z[j], 0, h); fs = 1 if ins[j - 1, i] else cut(R[i], Z[j], 0, -h)
            he, hw, hn, hs = fe * h, fw * h, fn * h, fs * h; r = R[i]; row = idx[j, i]
            if ins[j, i + 1]: A[row, idx[j, i + 1]] = 2 / (he * (he + hw)) - (1 / r) * hw / (he * (he + hw))
            if ins[j, i - 1]: A[row, idx[j, i - 1]] = 2 / (hw * (he + hw)) + (1 / r) * he / (hw * (he + hw))
            if ins[j + 1, i]: A[row, idx[j + 1, i]] = 2 / (hn * (hn + hs))
            if ins[j - 1, i]: A[row, idx[j - 1, i]] = 2 / (hs * (hn + hs))
            A[row, row] = -2 / (he * hw) - ((1 / r) * (he - hw)) / (he * hw) - 2 / (hn * hs)
    A = A.tocsr()
    pos = [(j, i) for j in range(nz) for i in range(nr) if ins[j, i]]
    rr = np.array([R[i] for j, i in pos])
    psi = spsolve(A, np.ones(N))      # first guess: Delta* psi = 1
    full = lambda v: {pos[m]: v[m] for m in range(N)}
    for it in range(picard):
        # axis with the same parabolic refinement
        pm = {pos[m]: psi[m] for m in range(N)}
        j0, i0 = min(pm, key=pm.get); best = pm[(j0, i0)]
        g = lambda jj, ii: pm.get((jj, ii), 0.0)
        pr = (g(j0, i0 - 1) - g(j0, i0 + 1)) / (2 * (g(j0, i0 - 1) - 2 * best + g(j0, i0 + 1)) or 1)
        pz = (g(j0 - 1, i0) - g(j0 + 1, i0)) / (2 * (g(j0 - 1, i0) - 2 * best + g(j0 + 1, i0)) or 1)
        dr = pr if abs(pr) < 1 else 0; dz = pz if abs(pz) < 1 else 0
        p0 = best - 0.25 * ((g(j0, i0 + 1) - g(j0, i0 - 1)) * dr + (g(j0 + 1, i0) - g(j0 - 1, i0)) * dz)
        psi0 = min(best, p0); Raxis = R[i0] + dr * h
        x = np.clip(1 - psi / psi0, 0, 1)
        gp = np.array([g_of(v, specP) for v in x]); gf = np.array([g_of(v, specF) for v in x])
        S = beta0 * rr ** 2 / R0 ** 2 * gp + (1 - beta0) * gf
        lam = MU0 * Ip / np.sum(S / rr * h * h)
        psi = lam * spsolve(A, S)
    return dict(lam=lam, psi0=psi0, Raxis=Raxis, psiSum=float(psi.sum()), psiMin=float(psi.min()), N=N)

cases = {}
# case A: asymmetric (lower single-null-like) boundary, polynomial p' and a different power-law FF', fixed pressure share
shA = dict(R0=1.7, a=0.6, kU=1.6, kL=1.9, dU=0.3, dL=0.6)
PA = miller(shA['R0'], shA['a'], shA['kU'], shA['kL'], shA['dU'], shA['dL'])
specP = {'poly': [1.0, -0.5, -0.3], 'alpha': 2, 'gamma': 1}; specF = {'alpha': 1.5, 'gamma': 1.3}
sA = solve(PA, shA['R0'], 1.2e6, 2.0, 0.45, specP, specF)
sA['pts'] = {str(i): PA[i].tolist() for i in (0, 90, 180, 360, 450, 540, 700)}
sA['p_tail'] = {str(x): tail(x, specP) for x in (0.0, 0.3, 0.7)}; sA['f_tail'] = {str(x): tail(x, specF) for x in (0.0, 0.3, 0.7)}
sA['g'] = {str(x): [g_of(x, specP), g_of(x, specF)] for x in (0.0, 0.25, 0.6, 1.0)}
cases['A'] = sA
# case B: symmetric boundary, same polynomial for both profiles given separately vs explicit different amplitudes (beta0 0.8)
shB = dict(R0=1.67, a=0.67, k=1.6, d=0.35)
PB = miller(shB['R0'], shB['a'], shB['k'], shB['k'], shB['d'], shB['d'])
sB = solve(PB, shB['R0'], 1.5e6, 2.0, 0.8, {'alpha': 2, 'gamma': 2}, {'poly': [1.0, -0.4], 'alpha': 2, 'gamma': 1})
cases['B'] = sB
json.dump(cases, open('tests/research2/tokamak-equilibrium-separate.ref.json', 'w'), indent=1)
print({k: {a: b for a, b in v.items() if a in ('lam', 'psi0', 'Raxis', 'psiSum', 'N')} for k, v in cases.items()})
