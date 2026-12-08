# Reference numbers for tests/research2/relic-abundance.mjs: the same Boltzmann equation, g*(T) table and Y_eq, solved with
# scipy.integrate.solve_ivp(method='Radau') at rtol 1e-11, Bessel K2 from scipy.special.kve, required cross sections from brentq.
import sys, re, json
sys.path.insert(0, '/tmp/b26py')
import numpy as np
from scipy.integrate import solve_ivp
from scipy.special import kve, kv
from scipy.optimize import brentq
src = open('src/lib/sci/relic-abundance-gstar.ts').read()
G_RHO = np.array(json.loads(re.search(r'G_RHO = (\[.*?\]);', src).group(1))); G_S = np.array(json.loads(re.search(r'G_S = (\[.*?\]);', src).group(1)))
PER, LO = 24, -6.0
LR, LS = np.log(G_RHO), np.log(G_S); N = len(G_S)
DS = np.array([(LS[min(N-1, i+1)] - LS[max(0, i-1)]) / ((min(N-1, i+1) - max(0, i-1)) / PER * np.log(10)) for i in range(N)])
def gs(T):
    u = (np.log10(T) - LO) * PER
    if not u > 0: i, f = 0, 0.0
    elif u >= N - 1: i, f = N - 2, 1.0
    else: i = int(np.floor(u)); f = u - i
    out = (not (T >= 10**LO)) or T > 10**(LO + (N-1)/PER)
    d = 0.0 if out else DS[i] + f*(DS[i+1]-DS[i])
    return np.exp(LR[i] + f*(LR[i+1]-LR[i])), np.exp(LS[i] + f*(LS[i+1]-LS[i])), d
MPL = 1.220890e19; C = 1.16733e-17; T0 = 8.617333262e-14*2.7255; HC = 1.973269804e-14
S0 = 2*np.pi**2/45*3.9091*(T0/HC)**3; RHOC = 1.05367e-5
def model(m, g, a, b, half):
    def sv(x): return (a + 6*b/x)/C
    def Yeq(x): return 45*g/(4*np.pi**4*gs(m/x)[1])*x*x*kve(2, x)*np.exp(-x)
    def K(x):
        r, s, d = gs(m/x); return np.sqrt(np.pi/45)*MPL*m*(s/np.sqrt(r)*(1+d/3))*sv(x)*(0.5 if half else 1)/x**2
    return Yeq, K
def solve(m, g, a, b, half, x1=None):
    x1 = x1 or max(2000.0, m/2e-4)
    Yeq, K = model(m, g, a, b, half)
    s = solve_ivp(lambda x, Y: -K(x)*(Y*Y - Yeq(x)**2), [1, x1], [Yeq(1.0)], method='Radau', rtol=1e-11, atol=1e-40, dense_output=True)
    # same tail as the page: 1/Y_inf = 1/Y(x1) + int_{x1}^inf K dx with g_* fixed
    r, sg, d = gs(m/x1); tail = np.sqrt(np.pi/45)*MPL*m*(sg/np.sqrt(r)*(1+d/3))*(0.5 if half else 1)*(a/x1 + 3*b/x1**2)/C
    s.Yinf = 1/(1/s.y[0, -1] + tail)
    return s, Yeq
cases = [dict(id='wimp100', m=100, g=2, a=2.2e-26, b=0, half=False), dict(id='pwave10', m=10, g=2, a=0, b=3e-26, half=False), dict(id='dirac1000', m=1000, g=4, a=4.4e-26, b=0, half=True),
         dict(id='qcd3', m=3, g=2, a=3.5e-26, b=0, half=False), dict(id='mixed50', m=50, g=2, a=1e-26, b=5e-26, half=False), dict(id='heavy1e5', m=1e5, g=2, a=2.4e-26, b=0, half=False)]
out = {'cases': []}
for c in cases:
    s, Yeq = solve(c['m'], c['g'], c['a'], c['b'], c['half'])
    Yinf = float(s.Yinf); xs = [5.0, 10.0, 20.0, 40.0, 100.0]
    out['cases'].append(dict(c, Yinf=Yinf, omega=float(c['m']*S0*Yinf/RHOC), Y_at={str(int(x)): float(s.sol(x)[0]) for x in xs}, Yeq_at={str(int(x)): float(Yeq(x)) for x in xs}))
req = []
for m, g, half in [(10, 2, False), (100, 2, False), (1000, 2, False), (100, 4, True), (3, 2, False)]:
    f = lambda la: np.log(m*S0*solve(m, g, np.exp(la), 0, half)[0].Yinf/RHOC) - np.log(0.12)
    la = brentq(f, np.log(1e-27), np.log(1e-24), xtol=1e-9); req.append(dict(m=m, g=g, half=half, a=float(np.exp(la))))
out['required'] = req
out['yeq1'] = {str(g): float(model(100, g, 1e-26, 0, False)[0](1.0)) for g in (1, 2, 4)}
out['k2'] = {str(x): float(kv(2, x)) for x in [0.1, 0.5, 1, 2, 5, 10, 20, 24.9, 25.1, 40, 100]}
out['s0'] = float(S0); out['gstar'] = {str(T): list(map(float, gs(T)[:2])) for T in [1e-6, 1e-3, 0.01, 0.3, 1, 10, 100, 1000, 1e4]}
json.dump(out, open('tests/research2/relic-abundance.ref.json', 'w'))
for c in out['cases']: print(c['id'], c['omega'])
print(req)
