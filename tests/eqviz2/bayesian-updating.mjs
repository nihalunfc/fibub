// Checks for src/lib/sci/bayesian-updating.ts against closed forms: Beta tails equal binomial tails, Gamma tails equal Poisson tails,
// the normal-normal precision formula, the rule of succession and the disease-test odds. Run: node tests/eqviz2/bayesian-updating.mjs
import * as B from '../../src/lib/sci/bayesian-updating.ts';
let fails = 0; const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ${b})`);
const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
// 1 Beta(1,1) prior, 7 heads in 10 flips -> Beta(8,4), mean 2/3
const p1 = B.coinPosterior(1, 1, 7, 10);
ok(p1.params.a === 8 && p1.params.b === 4, 'flat prior plus 7 heads in 10 flips gives Beta(8, 4)');
near(p1.dist.mean, 2 / 3, 1e-12, 'Beta(8, 4) mean 8/12');
near(p1.dist.sd, Math.sqrt((8 * 4) / (144 * 13)), 1e-12, 'Beta(8, 4) standard deviation');
// 2 Beta(8,4) cdf = P(Bin(11, x) >= 8), an exact identity for whole-number shapes; invert it independently
const binTail = (x) => { let s = 0; for (let j = 8; j <= 11; j++) s += choose(11, j) * x ** j * (1 - x) ** (11 - j); return s; };
const inv = (f, p) => { let lo = 0, hi = 1; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; };
const [ql, qh] = B.equalTailed(p1.dist, 0.95);
near(ql, inv(binTail, 0.025), 1e-9, '2.5% quantile of Beta(8, 4) equals the binomial-tail inversion');
near(qh, inv(binTail, 0.975), 1e-9, '97.5% quantile of Beta(8, 4) equals the binomial-tail inversion');
// 3 normal with known sigma: prior N(0, 2^2), sigma 2, n = 4, mean 3 -> precision 1.25, mean 2.4, sd 0.894427
const p3 = B.normalPosterior(0, 2, 2, 4, 12);
near(p3.params.mu, 2.4, 1e-12, 'normal-normal posterior mean 2.4'); near(p3.params.tau, Math.sqrt(0.8), 1e-12, 'normal-normal posterior sd sqrt(0.8)');
const ci = B.normalCI(4, 12, 2), flat = B.normalPosterior(0, Infinity, 2, 4, 12), cr = B.equalTailed(flat.dist, 0.95);
near(cr[0], ci[0], 1e-6, 'flat prior: credible interval lower end equals the classical xbar - 1.96 sigma/sqrt(n)'); near(cr[1], ci[1], 1e-6, 'flat prior: credible interval upper end equals the classical interval');
near(ci[1] - ci[0], 2 * 1.959963984540054 * 1, 1e-6, 'interval width 2 x 1.96 x sigma/sqrt(n) = 3.92');
// 4 Poisson: Gamma(2, rate 1) prior, counts 2,3,4 (sum 9, n 3) -> Gamma(11, rate 4); Gamma tail = Poisson tail
const p4 = B.poissonPosterior(2, 1, 3, 9);
ok(p4.params.alpha === 11 && p4.params.beta === 4, 'Gamma(2, 1) prior plus counts 2, 3, 4 gives Gamma(11, 4)'); near(p4.dist.mean, 2.75, 1e-12, 'posterior mean 11/4');
const poisTail = (lam) => { let s = 0, t = Math.exp(-lam); for (let j = 0; j < 11; j++) { s += t; t *= lam / (j + 1); } return 1 - s; }; // P(Pois(lam) >= 11)
near(p4.dist.cdf(1.5), poisTail(1.5 * 4), 1e-10, 'Gamma(11, 4) cdf at 1.5 equals the Poisson tail P(N >= 11) with mean 6');
let ps = 0; for (let j = 0; j < 400; j++) ps += B.poissonPredictivePmf(j, 11, 4); near(ps, 1, 1e-9, 'Poisson predictive (negative binomial) sums to 1');
// 5 rule of succession and beta-binomial predictive
near(B.coinPredictive(1 + 3, 1 + 0), 4 / 5, 1e-12, 'rule of succession after 3 heads in 3: 4/5');
let bb = 0; for (let j = 0; j <= 10; j++) bb += B.betaBinomPmf(j, 10, 8, 4); near(bb, 1, 1e-10, 'beta-binomial predictive sums to 1');
near(B.betaBinomPmf(1, 1, 8, 4), 8 / 12, 1e-12, 'predictive of one more head = posterior mean');
// 6 exact confidence interval is wider than credible interval with Jeffreys prior (Clopper-Pearson is conservative)
const cp = B.clopperPearson(7, 10), jf = B.equalTailed(B.coinPosterior(0.5, 0.5, 7, 10).dist);
ok(cp[1] - cp[0] > jf[1] - jf[0], `Clopper-Pearson (${cp.map((v) => v.toFixed(3))}) is wider than the Jeffreys credible interval (${jf.map((v) => v.toFixed(3))})`);
near(cp[0], 0.34755, 2e-4, 'Clopper-Pearson lower bound for 7 of 10 (published 0.3475)');
// 7 disease test: 1% prevalence, 90% sensitive, 90% specific -> 1/12 after one positive, 0.45 after two
near(B.diseaseUpdate(0.01, 0.9, 0.9, [true]), 0.009 / 0.108, 1e-12, 'one positive test: 0.009/0.108 = 8.3%'); near(B.diseaseUpdate(0.01, 0.9, 0.9, [true, true]), 81 / 180, 1e-12, 'two positive tests: odds x 81, probability 0.45');
near(B.diseaseUpdate(0, 0.99, 0.99, [true, true, true]), 0, 0, 'prior prevalence exactly 0 can never be moved (Cromwell)');
// 8 grid posterior equals the closed form, and a prior that is 0 above 0.5 stays 0 there
const xs = Array.from({ length: 2001 }, (_, i) => i / 2000), post = B.gridPosterior(xs, (x) => B.betaDist(2, 2).pdf(x), B.coinLoglik(7, 10)), cl = B.betaDist(9, 5);
let md = 0; for (let i = 100; i < 1900; i++) md = Math.max(md, Math.abs(post[i] - cl.pdf(xs[i]))); ok(md < 2e-3, `grid prior x likelihood equals Beta(9, 5) (max difference ${md.toExponential(1)})`);
const cap = B.gridPosterior(xs, (x) => (x <= 0.5 ? 1 : 0), B.coinLoglik(95, 100)); let above = 0; for (let i = 0; i < xs.length; i++) if (xs[i] > 0.5) above += cap[i];
ok(above === 0, 'prior that rules out heads chance above 0.5: after 95 heads in 100 the posterior still has zero mass above 0.5');
// 9 improper priors
ok(B.coinPosterior(0, 0, 0, 0).dist === null && B.coinPosterior(0, 0, 3, 3).dist === null && B.coinPosterior(0, 0, 3, 5).dist !== null, 'Beta(0, 0) is improper with no data and with all heads; proper once both heads and tails are seen');
ok(B.normalPosterior(0, Infinity, 1, 0, 0).dist === null && B.poissonPosterior(0, 0, 0, 0).dist === null, 'flat normal and Gamma(0, 0) priors give no posterior without data');
// 10 two people converge
const d = (n, k) => Math.abs(B.coinPosterior(1, 1, k, n).dist.mean - B.coinPosterior(40, 10, k, n).dist.mean);
ok(d(0, 0) > 0.29 && d(1000, 300) < 0.025 && d(100, 30) > d(1000, 300), `priors with means 0.5 and 0.8 end up ${d(1000, 300).toFixed(3)} apart after 1000 flips`);
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
