import numpy as np, json
from scipy.optimize import brentq
a=1/137.035999084; re=2.8179403262e-13; NA=6.02214076e23
def f(Z): a2=(a*Z)**2; return a2*(1/(1+a2)+0.20206-0.0369*a2+0.0083*a2**2-0.002*a2**3)
LR={1:(5.31,6.144),2:(4.79,5.621),3:(4.74,5.805),4:(4.71,5.924)}
def X0(Z,A):
    lr,lp=LR.get(Z,(np.log(184.15*Z**(-1/3)),np.log(1194*Z**(-2/3))))
    return 1/(4*a*re*re*NA/A*(Z*Z*(lr-f(Z))+Z*lp))
out={'X0':{k:X0(*v) for k,v in {'Pb':(82,207.2),'Fe':(26,55.845),'Al':(13,26.982),'H':(1,1.008),'C':(6,12.011)}.items()}}
# PbWO4 mixture
els={'Pb':(82,207.2,1),'W':(74,183.84,1),'O':(8,15.999,4)}
mass=sum(A*n for Z,A,n in els.values()); inv=sum(A*n/mass/X0(Z,A) for Z,A,n in els.values()); out['pbwo4_X0']=1/inv
Zeff=sum(Z*A*n/mass for Z,A,n in els.values()); out['pbwo4_Zeff']=Zeff; out['pbwo4_Ec']=610/(Zeff+1.24); out['pbwo4_RM']=21.2*(1/inv)/out['pbwo4_Ec']/8.28
# highland
def hl(p,m,z,r): b=p/np.hypot(p,m); return 13.6/(b*p)*z*np.sqrt(r)*(1+0.038*np.log(r*z*z/b**2))
out['hl']=[hl(1000,105.6583755,1,0.02),hl(200,139.57039,1,0.1),hl(50,0.51099895,1,0.5)]
# cherenkov
n=1.333;m=139.57039;p=500;b=p/np.hypot(p,m);th=np.arccos(1/(n*b)); aoh=a/1.973269804e-5; out['ch']=[th,aoh*np.sin(th)**2*2.0**2, m/np.sqrt(n*n-1)]
# TR
g=2000; hwp=28.816*np.sqrt(0.95*0.5)  # approx
out['tr']=[a*g*hwp/3, a/np.pi*((np.log(g*hwp/2000)-1)**2+np.pi**2/12)]
# tracker: independent construction through numpy: covariance of fitted c by generalized least squares
def trk(N,L,sig,B,pT,mass,x):
    s=np.linspace(0,L,N); p=pT*1000; b=p/np.hypot(p,mass)
    th2=((13.6/(b*p))**2*(x/N)*(1+0.038*np.log(x/b**2))**2) if x>0 else 0
    C=sig**2*np.eye(N)
    for i in range(N):
        for k in range(N):
            C[i,k]+=sum(th2*(s[i]-s[j])*(s[k]-s[j]) for j in range(min(i,k)))
    A=np.stack([np.ones(N),s,s**2/2],1); cov=np.linalg.inv(A.T@np.linalg.inv(C)@A); kap=0.299792458*B/pT
    return np.sqrt(cov[2,2])/kap
out['trk']=[trk(10,1.0,1e-4,2.0,10.0,139.57,0),trk(10,1.0,1e-4,2.0,10.0,139.57,0.05),trk(30,0.8,2e-4,3.8,50.0,105.658,0.1),trk(5,0.5,5e-5,1.0,1.0,139.57,0.02)]
# tof
c=0.299792458
def tof(p,m1,m2,L): b1=p/np.hypot(p,m1/1000); b2=p/np.hypot(p,m2/1000); return L/c*(1/b1-1/b2)
out['tof']=[tof(3,139.57039,493.677,4.0), tof(1,493.677,938.27208816,2.5)]
json.dump(out,open('tests/research2/ref/particle-detectors.json','w')); print(out)
