import numpy as np, scipy.special as sp, json
out={}
eps=[0.3,-0.4,0.1,0.7,-0.2,0.5,-0.6,0.25,0.0,0.45]
n=len(eps)
H=np.diag(eps)+np.diag(np.ones(n-1),1)+np.diag(np.ones(n-1),-1)
w,v=np.linalg.eigh(H); out['open_eig']=w.tolist(); out['open_ipr']=(v**4).sum(0).tolist()
Hp=H.copy(); Hp[0,-1]=Hp[-1,0]=1
out['per_eig']=np.linalg.eigvalsh(Hp).tolist()
# 2D 3x4? use 4x4 periodic
L=4; eps2=np.array([0.1*((i*7)%11)-0.5 for i in range(L*L)])
H2=np.diag(eps2)
for x in range(L):
  for y in range(L):
    i=x*1+y*L  # index x + y*L
    j=((x+1)%L)+y*L; k=x+((y+1)%L)*L
    for q in (j,k): H2[i,q]=1; H2[q,i]=1
out['eps2']=eps2.tolist(); out['eig2']=np.linalg.eigvalsh(H2).tolist()
L=3; eps3=np.array([0.05*((i*5)%13)-0.3 for i in range(L**3)]); H3=np.diag(eps3)
for x in range(L):
 for y in range(L):
  for z in range(L):
    i=x+y*L+z*L*L
    for q in (((x+1)%L)+y*L+z*L*L, x+((y+1)%L)*L+z*L*L, x+y*L+((z+1)%L)*L*L):
      if q!=i: H3[i,q]=1; H3[q,i]=1
out['eps3']=eps3.tolist(); out['eig3']=np.linalg.eigvalsh(H3).tolist()
# lyapunov
rng=np.random.default_rng(1); e=(rng.random(2000)-0.5)*1.5
def lyap(e,E):
  a,b,s=1.0,0.0,0.0
  for x in e:
    c=(E-x)*a-b; b=a; a=c; nr=np.hypot(a,b); s+=np.log(nr); a/=nr; b/=nr
  return s/len(e)
out['lyap_eps']=e.tolist(); out['lyap']=[lyap(e,E) for E in (0.0,0.7,-1.3)]
# AA: gamma over long chain
V=3.0; beta=(5**.5-1)/2; N=200000
e=V*np.cos(2*np.pi*beta*np.arange(N)+0.3)
out['aa_gamma']=lyap(e,0.5)  # E=0.5 in spectrum? check
# kicked rotor: full matrix with scipy jv
def kr(K,h,kicks,N):
  k=K/h; ns=np.arange(-N,N+1); d=ns[:,None]-ns[None,:]
  B=((-1j)**(d%4))*sp.jv(d,k)  # (-i)^d J_d(k)
  F=np.exp(-1j*h*ns**2/2)
  psi=np.zeros(2*N+1,complex); psi[N]=1; m2=[0]
  for _ in range(kicks):
    psi=F*(B@psi); m2.append(float((ns**2*abs(psi)**2).sum()))
  return m2
out['kr1']=kr(5.0,1.0,12,120); out['kr2']=kr(2.0,2.5,15,80)
json.dump(out,open('tests/research2/ref/anderson-localisation.json','w'))
print(out['lyap'],out['aa_gamma'],np.log(1.5), out['kr1'][-1])
