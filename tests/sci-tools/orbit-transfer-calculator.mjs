// Orbit transfer calculator: Hohmann transfer in dimensionless form (μ = 1, start radius 1), against the closed forms
// Δv/v = √(2ρ/(1+ρ)) − 1 + √(1/ρ)(1 − √(2/(1+ρ))) and t = π √(((1+ρ)/2)³). The LEO-to-GEO and Earth-to-Mars checks
// live in tests/sci.mjs. New with the article on Quarta (2025), Aerospace 12: 307 (augmented Hohmann transfer).
import { hohmann } from '../../src/lib/sci/orbit.ts';

export default async (check) => {
  const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
  const closed = (p) => Math.abs(Math.sqrt((2 * p) / (1 + p)) - 1) + Math.sqrt(1 / p) * Math.abs(1 - Math.sqrt(2 / (1 + p)));
  check('orbit transfer: doubling the radius costs 28.45 % of the starting speed', near(hohmann(1, 1, 2).dv, closed(2)) && near(hohmann(1, 1, 2).dv, 0.284457, 1e-5));
  check('orbit transfer: halving the radius costs 40.23 %', near(hohmann(1, 1, 0.5).dv, closed(0.5)) && near(hohmann(1, 1, 0.5).dv, 0.402283, 1e-5));
  check('orbit transfer: flight time π((1+ρ)/2)^1.5', near(hohmann(1, 1, 2).tof, Math.PI * 1.5 ** 1.5) && near(hohmann(1, 1, 0.5).tof, Math.PI * 0.75 ** 1.5));
  check('orbit transfer: the Hohmann cost peaks at ratio 15.58 (53.6 %)', hohmann(1, 1, 15.58).dv > hohmann(1, 1, 14).dv && hohmann(1, 1, 15.58).dv > hohmann(1, 1, 17).dv && near(hohmann(1, 1, 15.58).dv, 0.536258, 1e-5));
  // New with the Europa Clipper flyby article: Earth (1 AU) to Jupiter (5.2034 AU) and Europa's circular orbit.
  { const { BODIES, AU } = await import('../../src/lib/sci/orbit.ts'), mu = Object.fromEntries(BODIES.map((b) => [b.id, b.mu]));
    const ej = hohmann(mu.sun, AU, 5.2034 * AU), eu = hohmann(mu.jupiter, 671022, 671022);
    check('orbit transfer: Earth to Jupiter first burn 8.79 km/s, 2.73 years; Europa 13.74 km/s, 3.551 days', Math.abs(ej.dv1 - 8.7931) < 5e-4 && Math.abs(ej.tof / (365.25 * 86400) - 2.7314) < 5e-4 && Math.abs(eu.v1 - 13.7403) < 5e-4 && Math.abs(eu.T1 / 86400 - 3.5515) < 5e-4); }
};
