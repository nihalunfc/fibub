// #T1311 Matrix console: pinned headline values from recent papers (checked 2026-12-07; numbers computed by the tool, paper values quoted rounded).
// Hyman (2026), arXiv 2608.00367, Examples 5.1 and 11.2: singular values 6.194, 2.373, 0 of A; condition numbers 3.370 and 3.822 of B and C;
// Frobenius norm 2*sqrt(13) of the invariance residual. Generalised eigenvalues eig(A,B) must use B (it silently ignored B before 2026-12-07);
// the 5x5 blocks are from Kressner and Plestenjak (2023), arXiv 2305.13118, Example 3 (eigenvalues 1 +- i, 2, and an infinite one when B is singular).
import { Interp } from '../../src/lib/sci/matrix-console.ts';
export default async (check, h) => {
  const it = new Interp(), run = (s) => { const r = it.run(s); if (r.error) throw new Error(r.error.message); return r; };
  const v = (n) => it.vars.get(n).re.slice();
  run('T=[1 0;0 1;1 1]; S=diag([-2 -3]); W=[1 0 0;0 1 1]; M=W*T; B=M*S; C=S*M; A=T*S*W; sA=svd(A); sB=svd(B); sC=svd(C); cB=cond(B); cC=cond(C);');
  check('matrix-console: Hyman 2026 Ex 5.1 singular values of A (6.194, 2.373, 0)', Math.abs(v('sA')[0] - 6.194) < 5e-4 && Math.abs(v('sA')[1] - 2.373) < 5e-4 && v('sA')[2] < 1e-12);
  check('matrix-console: Hyman 2026 Table 2 singular values and condition numbers of B and C', Math.abs(v('sB')[0] - 6.359) < 5e-4 && Math.abs(v('sB')[1] - 1.887) < 5e-4 && Math.abs(v('cB')[0] - 3.370) < 5e-4 && Math.abs(v('sC')[0] - 6.772) < 5e-4 && Math.abs(v('sC')[1] - 1.772) < 5e-4 && Math.abs(v('cC')[0] - 3.822) < 5e-4);
  run("L=[-1 -1 -1;0 -2 -1;0 0 1]; Lr=W(:,:)*0; W2=[1 0 0;0 1 0]; Lr=W2*L*T; R=L*T-T*Lr; nr=norm(R,'fro');");
  check('matrix-console: Hyman 2026 Ex 11.2 residual Frobenius norm 2*sqrt(13)', Math.abs(v('nr')[0] - 2 * Math.sqrt(13)) < 1e-12);
  run('A=[-2e3 1e7; 0 3]; E=expm(A);');
  check('matrix-console: expm of the badly scaled A of Al-Mohy (2025), arXiv 2410.03575 Sec. 4.2: E(1,2) = 1e7 e^3 / 2003', Math.abs(v('E')[2] / (1e7 * Math.exp(3) / 2003) - 1) < 1e-10 && Math.abs(v('E')[3] / Math.exp(3) - 1) < 1e-12);
  run('U=[6.1227573641555475 -7.666995093942545 1.2542965401773365 -1.7033088183837894 -1.3579478763313375; 0 -6.059958387441753 -0.6957971329325684 -2.595639228824825 9.968998549934648; 0 0 -0.8438622544540512 -2.0041390383268505 -3.165451653615364; 0 0 0 2.873276108879292 -0.5994063871997399; 0 0 0 0 -0.5485169237932047]; F=expm(U);');
  check('matrix-console: expm of a random upper triangular 5x5 matches scipy (first row 456.1206528753, -287.0506856238, 110.6509042263)', Math.abs(v('F')[0] / 456.120652875305 - 1) < 1e-11 && Math.abs(v('F')[5] / -287.05068562380154 - 1) < 1e-11 && Math.abs(v('F')[10] / 110.65090422630756 - 1) < 1e-11);
  run('e1 = eig([2 0;0 6],[1 0;0 3]);');
  check('matrix-console: eig(A, B) uses B (was ignored): eig(diag(2,6), diag(1,3)) = 2, 2', v('e1').every((x) => Math.abs(x - 2) < 1e-12));
  run('A20=[1 0 0 0 0;0 2 0 0 0;0 0 1 1 0;0 0 -1 1 0;0 0 0 0 1]; B20=diag([1 1 1 1 0]); g=eig(A20,B20);');
  const g = it.vars.get('g'); const mods = g.re.map((x, i) => [x, g.im ? g.im[i] : 0]);
  check('matrix-console: Kressner-Plestenjak 2023 Ex 3 block: eig(A20, B20) has 1+i, 1-i, 1, 2 and one Inf', mods.filter((p) => p[0] === Infinity).length === 1 && mods.filter((p) => Math.abs(p[0] - 1) < 1e-9 && Math.abs(Math.abs(p[1]) - 1) < 1e-9).length === 2 && mods.some((p) => Math.abs(p[0] - 2) < 1e-9) && mods.some((p) => Math.abs(p[0] - 1) < 1e-9 && Math.abs(p[1]) < 1e-9));

  // AHP audit from Siregar, Saragih and Surjosatyo (2018), E3S Web of Conferences 67, 02012,
  // doi:10.1051/e3sconf/20186702012 (CC BY 4.0): the 6 x 6 comparison matrix of its Table 3 and the weights of its
  // Table 4. lambda_max 6.329363, CI 0.065873, CR 0.053123 against the random index 1.24 the paper itself prints.
  // The printed weights come from the column-mean recipe, not the principal eigenvector, and the row geometric mean
  // ties the two cost criteria exactly.
  {
    const AHP = '[1 1 5 3 3 3; 1 1 3 3 3 3; 0.20 0.33 1 1 1 3; 0.33 0.33 1 1 3 1; 0.33 0.33 1 0.33 1 1; 0.33 0.33 0.33 1 1 1]';
    const PAPER = [0.313, 0.283, 0.115, 0.122, 0.082, 0.085];
    run('Q=' + AHP + '; lmax=max(real(eig(Q))); ci=(lmax-6)/5; cr=ci/1.24;');
    h.near('matrix-console (E3S 67 02012, 2018): AHP largest eigenvalue 6.329363', v('lmax')[0], 6.329363, 5e-6);
    h.near('matrix-console: AHP consistency index 0.065873', v('ci')[0], 0.065873, 5e-6);
    h.near('matrix-console: AHP consistency ratio 0.053123, so the matrix is consistent', v('cr')[0], 0.053123, 5e-6);
    run('S=sum(Q,1); wc=sum(Q ./ [S;S;S;S;S;S], 2)/6; [V2,D2]=eig(Q); d2=real(diag(D2)); [m2,k2]=max(d2); we=abs(real(V2(:,k2))); we=we/sum(we);');
    const wc = v('wc'), we = v('we');
    const gap = (w) => Math.max(...w.map((x, i) => Math.abs(x - PAPER[i])));
    check('matrix-console: the column-mean AHP weights reproduce the paper to better than 0.001', gap(wc) < 1e-3);
    check('matrix-console: the principal-eigenvector weights do not (off by more than 0.005)', gap(we) > 5e-3);
    run('g=zeros(6,1); for i=1:6; p=1; for j=1:6; p=p*Q(i,j); end; g(i)=p^(1/6); end; wg=g/sum(g);');
    const wg = v('wg');
    check('matrix-console: the row geometric mean ties the two cost criteria exactly', Math.abs(wg[4] - wg[5]) < 1e-12);
    check('matrix-console: every AHP weight recipe sums to 1', [wc, we, wg].every((w) => Math.abs(w.reduce((a, b) => a + b, 0) - 1) < 1e-12));
  }
};
