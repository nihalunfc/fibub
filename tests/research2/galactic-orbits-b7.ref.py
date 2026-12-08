# Independent python implementation of the gala MilkyWayPotential (v1) formulas, a moving LMC and an orbit Monte Carlo (numpy/scipy).
import numpy as np, json, warnings
from scipy.integrate import solve_ivp
warnings.simplefilter('ignore')
G=4.300917270e-6  # kpc (km/s)^2/Msun
UT=0.9777922216807891 # Gyr per kpc/(km/s)
disk=(6.8e10,3.0,0.28); bulge=(5e9,1.0); nuc=(1.71e9,0.07); halo=(5.4e11,15.62)
def phi(R,z):
    r=np.sqrt(R*R+z*z)
    mn=-G*disk[0]/np.sqrt(R*R+(disk[1]+np.sqrt(z*z+disk[2]**2))**2)
    hb=-G*bulge[0]/(r+bulge[1]); hn=-G*nuc[0]/(r+nuc[1])
    nf=-G*halo[0]*np.log1p(r/halo[1])/r
    return mn+hb+hn+nf
def acc_mw(p):  # analytic gradient written independently in python (checked against finite differences below)
    x,y,z=p; R2=x*x+y*y; r=(R2+z*z)**0.5
    B=(z*z+disk[2]**2)**0.5; D=(R2+(disk[1]+B)**2)**0.5
    ax=-G*disk[0]*x/D**3; ay=-G*disk[0]*y/D**3; az=-G*disk[0]*z*(disk[1]+B)/(B*D**3)
    g=G*bulge[0]/(r+bulge[1])**2+G*nuc[0]/(r+nuc[1])**2+G*halo[0]*(np.log1p(r/halo[1])/r**2-1/(r*(r+halo[1])))
    return np.array([ax-g*x/r,ay-g*y/r,az-g*z/r])
def fd(p,h=1e-5):
    f=lambda q: phi(np.hypot(q[0],q[1]),q[2]); p=np.array(p,float)
    return -np.array([(f(p+h*e)-f(p-h*e))/(2*h) for e in np.eye(3)])
assert np.allclose(acc_mw([3,4,1]),fd([3,4,1]),rtol=1e-6),(acc_mw([3,4,1]),fd([3,4,1]))
assert np.allclose(acc_mw([30,-4,10]),fd([30,-4,10]),rtol=1e-6)
def vc(R):
    return np.sqrt(R*(-acc_mw([R,0,0])[0]))
def lmc_acc(d,M,a,prof):
    r=np.linalg.norm(d)
    g=G*M/(r*r+a*a)**1.5 if prof=='plummer' else G*M/(r*(r+a)**2)
    return -g*d
def rhs(t,y,lmc):
    xs,vs,xl,vl=y[0:3],y[3:6],y[6:9],y[9:12]
    a0=lmc_acc(-xl,lmc['M'],lmc['a'],lmc['prof']) if lmc['reflex'] else np.zeros(3)
    as_=acc_mw(xs)+lmc_acc(xs-xl,lmc['M'],lmc['a'],lmc['prof'])-a0
    al=acc_mw(xl)-a0
    return np.concatenate([vs,as_,vl,al])
def run_lmc(s0,T_gyr,lmc):
    y0=np.concatenate([s0,lmc['pos'],lmc['vel']])
    sol=solve_ivp(rhs,[0,T_gyr/UT],y0,args=(lmc,),method='DOP853',rtol=1e-11,atol=1e-11)
    return sol.y[:,-1].tolist()
out={'vc':[[R,float(vc(R))] for R in (0.1,1,4,8,8.122,15,30,100)],'phi':[[R,z,float(phi(R,z))] for R,z in ((8,0.02),(1,0.4),(20,3),(0.2,0.14))]}
s0=[8.1,0,0.02,-11,235,7]
lm=dict(M=1.5e11,a=17.0,prof='hernquist',pos=[1,-41,-28],vel=[57,-226,221],reflex=False)
out['lmc']=[]
for prof,refl,T in (('hernquist',False,-1.0),('plummer',True,-1.0),('hernquist',True,-2.0)):
    l=dict(lm,prof=prof,reflex=refl)
    out['lmc'].append({'prof':prof,'reflex':refl,'T':T,'s0':[8.0,0.5,1.5,-30,200,40],'end':run_lmc([8.0,0.5,1.5,-30,200,40],T,l)})
# plain orbit energy conservation reference
sol=solve_ivp(lambda t,y:np.concatenate([y[3:6],acc_mw(y[0:3])]),[0,2/UT],s0,method='DOP853',rtol=1e-12,atol=1e-12)
out['orbit']={'s0':s0,'T':2.0,'end':sol.y[:,-1].tolist()}
# sky -> galactocentric and Monte Carlo (same conventions as the tool: Sun at +x, U toward centre)
def sky(l,b,d,vlos,pml,pmb,R0,z0,U,V,W,v0):
    D=np.pi/180; l*=D;b*=D; k=4.740470463533348
    vl=k*pml*d; vb=k*pmb*d
    Uu=vlos*np.cos(b)*np.cos(l)-vl*np.sin(l)-vb*np.sin(b)*np.cos(l)+U
    Vv=vlos*np.cos(b)*np.sin(l)+vl*np.cos(l)-vb*np.sin(b)*np.sin(l)+V+v0
    Ww=vlos*np.sin(b)+vb*np.cos(b)+W
    return [R0-d*np.cos(b)*np.cos(l),d*np.cos(b)*np.sin(l),d*np.sin(b)+z0,-Uu,Vv,Ww]
star=(75,12,2.5,-40,3.1,-1.7); err=(0.25,3.0,0.1,0.1)
R0=8.0; v0=float(vc(R0)); sun=(R0,0.0208,11.1,12.24,7.25,v0)
def stats(s,T):
    sol=solve_ivp(lambda t,y:np.concatenate([y[3:6],acc_mw(y[0:3])]),[0,T/UT],s,method='DOP853',rtol=1e-9,atol=1e-9,dense_output=True)
    t=np.linspace(0,T/UT,1500); y=sol.sol(t); r=np.sqrt(y[0]**2+y[1]**2+y[2]**2)
    return r.min(),r.max(),(r.max()-r.min())/(r.max()+r.min()),np.abs(y[2]).max()
nominal=stats(sky(*star,*sun),3.0)
rng=np.random.default_rng(12345); N=500; samp=[]
for i in range(N):
    d=star[2]+err[0]*rng.standard_normal()
    st=(star[0],star[1],d,star[3]+err[1]*rng.standard_normal(),star[4]+err[2]*rng.standard_normal(),star[5]+err[3]*rng.standard_normal())
    samp.append(stats(sky(*st,*sun),3.0))
samp=np.array(samp)
out['mc']={'star':star,'err':err,'R0':R0,'v0':v0,'T':3.0,'nominal':list(nominal),'median':np.median(samp,0).tolist(),'p16':np.percentile(samp,16,axis=0).tolist(),'p84':np.percentile(samp,84,axis=0).tolist(),'sd':samp.std(axis=0,ddof=1).tolist(),'N':N}
out['pct']={'x':[3,1,4,1,5,9,2,6,5,3,5],'p':[16,50,84,0,100,33],'v':[float(np.percentile([3,1,4,1,5,9,2,6,5,3,5],q)) for q in (16,50,84,0,100,33)]}
json.dump(out,open('/home/user/wt/w4/tests/research2/galactic-orbits-b7.ref.json','w'),indent=1)
print(out['vc'][3:5],out['mc'])
