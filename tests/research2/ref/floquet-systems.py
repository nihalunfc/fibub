# Reference values for tests/research2/floquet-systems.mjs: Floquet quasienergies from scipy's adaptive ODE solver (DOP853, tight tolerance).
import numpy as np, json
from scipy.integrate import solve_ivp
from scipy.special import j0
sx=np.array([[0,1],[1,0]],complex); sy=np.array([[0,-1j],[1j,0]]); sz=np.diag([1,-1]).astype(complex)
def U_of(H,w,d):
    T=2*np.pi/w
    def f(t,y): return (-1j*H(t)@y.reshape(d,d)).ravel()
    r=solve_ivp(f,[0,T],np.eye(d,dtype=complex).ravel(),method='DOP853',rtol=1e-12,atol=1e-13)
    return r.y[:,-1].reshape(d,d)
def quasi(U,w):
    th=np.angle(np.linalg.eigvals(U)); e=-th*w/(2*np.pi); e=e-w*np.floor(e/w+.5); return sorted(e.tolist())
out={}
def tl(dl,tun,A,w,axis):
    ax=sx if axis=='x' else sz
    return lambda t: dl/2*sz+tun/2*sx+A*np.cos(w*t)*ax
out['tl_x']=quasi(U_of(tl(1.3,0.4,0.9,2.1,'x'),2.1,2),2.1)
out['tl_z']=quasi(U_of(tl(0.2,1.1,1.5,2.7,'z'),2.7,2),2.7)
def latt(kind,k,amp,w,drive,J=1,v=1,wv=0.6,V=1.2,p=1,q=3):
    d=1 if kind=='chain' else 2 if kind=='ssh' else q
    def H(t):
        M=np.zeros((d,d),complex); a=amp/w*np.sin(w*t) if drive=='field' else 0
        for j in range(d):
            ons=V*np.cos(2*np.pi*p*j/q) if kind=='harper' else 0
            if drive=='stagger': ons+=amp*np.cos(w*t)*(1 if j%2==0 else -1)
            M[j,j]+=ons
            t_=J if kind in('chain','harper') else (v if j==0 else wv)
            to=(j+1)%d; ph=a+(k if j==d-1 else 0)
            M[to,j]+=-t_*np.exp(1j*ph); M[j,to]+=-t_*np.exp(-1j*ph)
        return M
    return H,d
for name,args in {'ssh_stag':('ssh',0.7,0.8,3.0,'stagger'),'harper_field':('harper',0.4,1.5,2.5,'field'),'ssh_field':('ssh',-1.1,2.0,4.0,'field')}.items():
    H,d=latt(*args); out[name]=quasi(U_of(H,args[3],d),args[3])
# populations from up state to t=5 (two-level x drive)
H=tl(1.3,0.4,0.9,2.1,'x')
r=solve_ivp(lambda t,y:-1j*H(t)@y,[0,5],np.array([1,0],complex),method='DOP853',rtol=1e-12,atol=1e-13)
out['pup5']=float(abs(r.y[0,-1])**2)
json.dump(out,open('tests/research2/ref/floquet-systems.json','w'))
print(out)
