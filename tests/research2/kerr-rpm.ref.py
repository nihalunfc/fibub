# independent RPM check (Stella & Vietri 1999; Motta+2014 eqs.), python/scipy
import numpy as np, json
from scipy.optimize import fsolve
Ms=4.925490947e-6
def freqs(M,a,r):
    f=1/(2*np.pi*M*Ms)
    nphi=f/(r**1.5+a)
    nper=nphi*(1-np.sqrt(1-6/r+8*a*r**-1.5-3*a*a/r**2))
    nnod=nphi*(1-np.sqrt(1-4*a*r**-1.5+3*a*a/r**2))
    return nphi,nper,nnod
def inv(t,g):
    def F(x):
        M,a,r=x; p=freqs(M,a,r); return [(p[i]-t[i])/t[i] for i in range(3)]
    s=fsolve(F,g,xtol=1e-14); return s
out={'fwd':[],'inv':[]}
for M,a,r in [(10,0.5,8),(5.3,0.29,5.68),(8,0.9,3.5),(14,0.1,12),(3,0.7,6)]:
    out['fwd'].append([M,a,r,*freqs(M,a,r)])
tri=[441,298,17.3]
s=inv(tri,[5.3,0.3,5.7]); print('GRO',s,freqs(*s))
out['inv'].append({'tri':tri,'sol':list(s)})
json.dump(out,open('/home/user/wt/w4/tests/research2/kerr-rpm.ref.json','w'),indent=1)
