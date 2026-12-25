# Independent exact Riemann solver for stiffened gases p = (g-1) rho e - g pinf, left and right materials may differ.
# Written to differ from the TypeScript solver: shocks come from the Hugoniot energy relation solved numerically for the
# post-shock density (not the closed-form f_K), rarefactions from integrating du = -+ dp/(rho c) along the isentrope
# with scipy's ODE solver (not the closed-form Riemann invariant). Writes shock-tube-stiffened.ref.json.
# Run: python3 tests/research2/shock-tube-stiffened.ref.py
import json, math
from scipy.optimize import brentq
from scipy.integrate import solve_ivp

def e_of(p, rho, g, pinf): return (p + g * pinf) / ((g - 1) * rho)
def c_of(p, rho, g, pinf): return math.sqrt(g * (p + pinf) / rho)

def shock_rho(p2, p1, rho1, g, pinf):
    # Hugoniot: e2 - e1 = (p1 + p2)/2 * (1/rho1 - 1/rho2)
    f = lambda r2: e_of(p2, r2, g, pinf) - e_of(p1, rho1, g, pinf) - 0.5 * (p1 + p2) * (1 / rho1 - 1 / r2)
    hi = rho1 * (g + 1) / (g - 1) * (1 + 1e-9) if pinf == 0 else rho1 * 1e3
    return brentq(f, rho1 * (1 + 1e-12), hi, xtol=1e-14, rtol=1e-14)

def u_change(p2, K, g, pinf, side):
    """u* - uK for the wave on side (-1 left, +1 right) when the star pressure is p2"""
    rho, p1 = K[0], K[2]
    if p2 > p1:
        r2 = shock_rho(p2, p1, rho, g, pinf)
        du = math.sqrt((p2 - p1) * (1 / rho - 1 / r2))
        return (du if side == 1 else -du), r2
    rho_p = lambda p: rho * ((p + pinf) / (p1 + pinf)) ** (1 / g)
    sol = solve_ivp(lambda p, y: [1 / (rho_p(p) * c_of(p, rho_p(p), g, pinf))], [p1, p2], [0.0], rtol=1e-12, atol=1e-14)
    I = sol.y[0][-1]  # integral of dp/(rho c) from p1 to p2 (negative)
    return (I if side == 1 else -I), rho_p(p2)

def solve(L, R, gL, pL, gR, pR):
    pm = min(pL, pR)
    # the two sides must agree on the middle velocity: uR + dR(p) = uL + dL(p)
    G = lambda p: (R[1] + u_change(p, R, gR, pR, 1)[0]) - (L[1] + u_change(p, L, gL, pL, -1)[0])
    lo = -pm + 1e-9 * (min(L[2], R[2]) + pm); hi = max(L[2], R[2]) * 2
    while G(hi) < 0: hi *= 2
    ps = brentq(G, lo, hi, xtol=1e-12, rtol=1e-14)
    dL, rl = u_change(ps, L, gL, pL, -1); dR, rr = u_change(ps, R, gR, pR, 1)
    us = 0.5 * (L[1] + dL + R[1] + dR)
    return ps, us, rl, rr

def sample(L, R, gL, pL, gR, pR, xi, sol):
    ps, us, rl, rr = sol
    def side_state(K, g, pinf, s):
        rho, u, p1 = K
        if ps > p1:
            m = math.sqrt((ps - p1) / (1 / rho - 1 / (rl if s == -1 else rr)))
            S = u + s * m / rho   # shock speed: u -+ m/rho ... (left: u - m/rho)
            S = u - m / rho if s == -1 else u + m / rho
            inside = (xi >= S) if s == -1 else (xi <= S)
            return (K if not inside else (rl if s == -1 else rr, us, ps))
        # fan: find p in (ps, p1) with u(p) + s'*c(p) = xi, where u(p) = u -+ I
        rho_p = lambda p: rho * ((p + pinf) / (p1 + pinf)) ** (1 / g)
        def state(p):
            sol_ = solve_ivp(lambda q, y: [1 / (rho_p(q) * c_of(q, rho_p(q), g, pinf))], [p1, p], [0.0], rtol=1e-12, atol=1e-14)
            I = sol_.y[0][-1]
            uu = u - I if s == -1 else u + I   # left fan: u increases as p falls (I<0 so u - I > u)
            return rho_p(p), uu, p
        head = u - c_of(p1, rho, g, pinf) if s == -1 else u + c_of(p1, rho, g, pinf)
        tail = us - c_of(ps, rl if s == -1 else rr, g, pinf) if s == -1 else us + c_of(ps, rr, g, pinf)
        if (s == -1 and xi <= head) or (s == 1 and xi >= head): return K
        if (s == -1 and xi >= tail) or (s == 1 and xi <= tail): return (rl if s == -1 else rr, us, ps)
        f = lambda p: (state(p)[1] + (-1 if s == -1 else 1) * c_of(p, rho_p(p), g, pinf)) - xi
        p = brentq(f, ps, p1, xtol=1e-9 * abs(p1) + 1e-9, rtol=1e-13)
        return state(p)
    if xi <= us: return side_state(L, gL, pL, -1)
    return side_state(R, gR, pR, 1)

cases = {
  # name: (L=(rho,u,p), R, gL, pinfL, gR, pinfR, xis)
  'water_air': ((1000, 0, 1e9), (50, 0, 1e5), 4.4, 6e8, 1.4, 0.0, [-2800, -2000, -1000, -200, 500, 1500, 2600, 4000]),
  'water_water': ((1000, 0, 1e9), (1000, 0, 1e5), 4.4, 6e8, 4.4, 6e8, [-2800, -2000, -1000, 0, 1000, 2000, 2600, 4000]),
  'ideal_sod': ((1, 0, 1), (0.125, 0, 0.1), 1.4, 0.0, 1.4, 0.0, [-1.5, -0.5, 0.3, 0.8, 1.5, 2.5]),
  'two_gas': ((1, 0, 1), (0.125, 0, 0.1), 1.67, 0.0, 1.2, 0.0, [-1.5, -0.5, 0.3, 0.8, 1.5, 2.5]),
  'stiff_both_rare': ((1000, -20, 2e8), (1100, 20, 3e8), 6.1, 3.43e8, 4.4, 6e8, [-1500, -500, 0, 500, 1500]),
  'cavitation_side': ((1000, 0, 1e5), (1000, 300, 1e5), 4.4, 6e8, 4.4, 6e8, [-2000, -1000, 0, 1000, 2000]),
}
out = {}
for k, (L, R, gL, pL, gR, pR, xis) in cases.items():
    sol = solve(L, R, gL, pL, gR, pR)
    out[k] = {'pStar': sol[0], 'uStar': sol[1], 'rhoL': sol[2], 'rhoR': sol[3], 'xi': xis,
              'samples': [list(sample(L, R, gL, pL, gR, pR, xi, sol)) for xi in xis]}
    print(k, sol)
json.dump(out, open('tests/research2/shock-tube-stiffened.ref.json', 'w'), indent=1)
