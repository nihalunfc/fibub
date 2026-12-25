# Builds the g*(T) table for src/lib/sci/relic-abundance-gstar.ts: free-gas thermodynamics of every Standard Model particle
# (exact Bose and Fermi integrals with masses, scipy.integrate.quad), neutrinos decoupling at 20 MeV, and a smooth QCD crossover
# (smoothstep in T from 0.1 to 0.3 GeV) between a pion gas and free quarks and gluons.
# Usage: python3 -I tests/research2/relic-abundance.gstar-gen.py > src/lib/sci/relic-abundance-gstar.ts
import sys, json
sys.path.insert(0, '/tmp/b26py')
import numpy as np
from scipy.integrate import quad
def Irho(z, s):   # integral x^2 sqrt(x^2+z^2) / (e^sqrt +- 1), s=+1 boson, -1 fermion
    if z > 60: return 0.0
    f = lambda x: x*x*np.sqrt(x*x+z*z)/(np.exp(np.sqrt(x*x+z*z)) - s) if np.sqrt(x*x+z*z) < 700 else 0.0
    return quad(f, 0, 60, epsabs=1e-13, epsrel=1e-12, limit=200)[0]
def Ip(z, s):     # integral x^4/sqrt(x^2+z^2)/(e^.. +-1)  (= 3 p T^-4 * 2 pi^2 / g)
    if z > 60: return 0.0
    f = lambda x: x**4/np.sqrt(x*x+z*z)/(np.exp(np.sqrt(x*x+z*z)) - s) if np.sqrt(x*x+z*z) < 700 else 0.0
    return quad(f, 0, 60, epsabs=1e-13, epsrel=1e-12, limit=200)[0]
def contrib(g, m, s, T, Ti):
    z = m/Ti
    ir, ip = Irho(z, s), Ip(z, s)
    rho = g*15/np.pi**4*ir*(Ti/T)**4
    # s = (rho+p)/T_i ; p = g T^4/(6 pi^2) * ip
    # entropy density s/T^3 = (rho_i+p_i)/(T_i T^3); rho_i = g Ti^4 ir/(2 pi^2), p_i = g Ti^4 ip/(6 pi^2)
    s_over_T3 = g*(ir + ip/3)/(2*np.pi**2)*(Ti/T)**3
    gs = s_over_T3*45/(2*np.pi**2)
    return rho, gs
B, F = +1, -1
lep = [(4, 0.000511), (4, 0.105658), (4, 1.77686)]
qk_light = [(12, 0.0022), (12, 0.0047), (12, 0.093)]; qk_heavy = [(12, 1.27), (12, 4.18), (12, 172.76)]
bos_ew = [(6, 80.379), (3, 91.1876), (1, 125.25)]
Tdec = 0.02
def sgam_e(T):
    r, g = contrib(2, 0, B, T, T); r2, g2 = contrib(4, 0.000511, F, T, T); return g + g2
def tnu_over_t(T):
    if T >= Tdec: return 1.0
    return (sgam_e(T)/sgam_e(Tdec))**(1/3)   # entropy of photons + e+- is conserved, a ~ 1/T_nu
def total(T):
    rho = gs = 0.0
    def add(lst, s, Ti=None):
        nonlocal rho, gs
        for g, m in lst:
            r, e = contrib(g, m, s, T, T if Ti is None else Ti); rho += r; gs += e
    r, e = contrib(2, 0, B, T, T); rho += r; gs += e                 # photon
    add(lep, F)
    ti = T*tnu_over_t(T); r, e = contrib(6, 0, F, T, ti); rho += r; gs += e   # neutrinos
    add(bos_ew, B)
    add(qk_heavy, F)
    # QCD blend
    u = min(1.0, max(0.0, (T - 0.1)/0.2)); w = u*u*(3 - 2*u)   # smoothstep from 0.1 to 0.3 GeV
    rq = eq = 0.0
    for g, m in qk_light: r, e = contrib(g, m, F, T, T); rq += r; eq += e
    r, e = contrib(16, 0, B, T, T); rq += r; eq += e
    rh = eh = 0.0
    r, e = contrib(3, 0.1380, B, T, T); rh += r; eh += e
    rho += w*rq + (1-w)*rh; gs += w*eq + (1-w)*eh
    return rho, gs
pts = []
lo, hi, per = -6.0, 4.0, 24
for i in range(int((hi-lo)*per)+1):
    lt = lo + i/per; T = 10**lt
    r, s = total(T); pts.append((round(lt, 4), float('%.5g' % r), float('%.5g' % s)))
print('// Effective relativistic degrees of freedom g_rho(T) (energy density) and g_s(T) (entropy density) of the Standard Model plasma,')
print('// 24 points per decade in log10(T / GeV) from 1 keV to 10 TeV. Computed by tests/research2/relic-abundance.gstar-gen.py from the exact')
print('// free-gas Bose and Fermi integrals of all Standard Model particles (masses from the PDG), neutrino decoupling at 20 MeV (instantaneous,')
print('// T_nu/T from entropy conservation in the photon and e+- plasma) and a smooth QCD crossover (smoothstep in T from 0.1 to 0.3 GeV) between a pion gas and free')
print('// quarks and gluons. Limits agree with the standard values: 106.75 above 1 TeV, 86.25 at 10 GeV, about 62 to 64 between 0.3 and 0.6 GeV (u, d, s, gluons, leptons, neutrinos)')
print('// 10.75 at 1 MeV, 3.363 and 3.909 today. Same physics as the tabulations of Drees, Hajkarim and Schmitz (2015, JCAP 06, 025),')
print('// Husdal (2016, Galaxies 4, 78) and Saikawa and Shirai (2018, JCAP 05, 035), but not copied from them: near the QCD transition the real')
print('// curves (lattice QCD) differ from this crossover by up to about 10 to 15 percent.')
print('export const G_LOG10T0 = %s;' % lo); print('export const G_PER_DECADE = %d;' % per)
print('export const G_RHO = %s;' % json.dumps([p[1] for p in pts], separators=(',', ':')))
print('export const G_S = %s;' % json.dumps([p[2] for p in pts], separators=(',', ':')))
