import numpy as np

A = 101
AGES = np.arange(A)


def siler(p, x):
    a1, b1, a2, a3, b3 = p
    return a1 * np.exp(-b1 * x) + a2 + a3 * np.exp(b3 * x)


HI = {'M': (0.0020, 1.0, 0.00012, 2.4e-5, 0.094), 'F': (0.0017, 1.0, 0.00008, 7e-6, 0.103)}
LO = {'M': (0.16, 0.9, 0.012, 2.0e-4, 0.080), 'F': (0.14, 0.9, 0.011, 1.5e-4, 0.080)}


def e0_of(mu):
    l = np.ones(A)
    for x in range(A - 1):
        l[x + 1] = l[x] * np.exp(-mu[x])
    L = (l[:-1] + l[1:]) / 2
    return L.sum() + l[-1] / mu[-1]


def mu_for(sex, target):
    hi = np.log(siler(HI[sex], AGES))
    lo = np.log(siler(LO[sex], AGES))
    a, b = 0.0, 1.0
    if target >= e0_of(np.exp(hi)):
        return np.exp(hi)
    for _ in range(40):
        w = (a + b) / 2
        mu = np.exp((1 - w) * hi + w * lo)
        if e0_of(mu) > target:
            a = w
        else:
            b = w
    return np.exp((1 - (a + b) / 2) * hi + ((a + b) / 2) * lo)


def interp(table, y):
    ks = sorted(table)
    return float(np.interp(y, ks, [table[k] for k in ks]))


def stepfun(table, y):
    for (a, b), v in table.items():
        if a <= y <= b:
            return v
    return 0.0


def initial(total, r, e0, war_m, kid_deficit):
    out = {}
    for s in 'MF':
        mu = mu_for(s, e0 + (-1.5 if s == 'M' else 1.5))
        l = np.ones(A)
        for x in range(A - 1):
            l[x + 1] = l[x] * np.exp(-mu[x])
        out[s] = l * np.exp(-r * AGES)
    out['M'][25:45] *= war_m
    for s in 'MF':
        out[s][5:10] *= kid_deficit
    z = out['M'].sum() + out['F'].sum()
    for s in 'MF':
        out[s] = out[s] / z * total
    return out


def simulate(cfg, y0=1950, y1=2051):
    pop = initial(cfg['pop0'], cfg['r0'], cfg['e0'][1950], cfg['war_m'], cfg['kid_def'])
    hist = {}
    flows = {}
    for y in range(y0, y1 + 1):
        hist[y] = {s: pop[s].copy() for s in 'MF'}
        if y == y1:
            break
        e0t = interp(cfg['e0'], y) if y <= 2026 else interp(cfg['e0'], 2026) + 0.1 * (y - 2026)
        gap = interp({1950: 3.0, 1990: 5.5, 2026: 5.0}, y)
        mu = {'M': mu_for('M', e0t - gap / 2), 'F': mu_for('F', e0t + gap / 2)}
        q = {s: 1 - np.exp(-mu[s]) for s in 'MF'}
        tfr = interp(cfg['tfr'], min(y, 2026))
        if y > 2026:
            tfr = cfg.get('tfr_proj', tfr)
        mage = interp(cfg['mage'], min(y, 2026))
        f = np.exp(-0.5 * ((AGES - mage) / 5.3) ** 2)
        f[:15] = 0
        f[50:] = 0
        asfr = tfr * f / f.sum()
        war = stepfun(cfg['war'], y)
        extra = {'M': np.zeros(A), 'F': np.zeros(A)}
        if war > 0:
            tot = pop['M'].sum() + pop['F'].sum()
            mm = pop['M'][18:46].sum()
            extra['M'][18:46] += war * 0.55 * pop['M'][18:46] / mm
            for s in 'MF':
                extra[s] += war * 0.45 * pop[s] / tot
        base = {s: np.maximum(pop[s] - extra[s], 0) for s in 'MF'}
        surv = {s: base[s] * (1 - q[s]) for s in 'MF'}
        deaths = sum((pop[s] - surv[s]).sum() for s in 'MF')
        war_deaths = sum(extra[s].sum() for s in 'MF')
        mig = stepfun(cfg['mig'], y)
        mid = {s: (base[s] + surv[s]) / 2 for s in 'MF'}
        births = float((asfr * mid['F']).sum())
        new = {}
        for s in 'MF':
            p = surv[s].copy()
            if mig != 0:
                if cfg.get('mig_kind', 'work') == 'work':
                    wts = np.zeros(A)
                    wts[15:40] = 1
                else:
                    wts = np.zeros(A)
                    wts[0:60] = 1
                p = p + mig * 0.5 * wts / wts.sum()
            nxt = np.zeros(A)
            nxt[1:] = p[:-1]
            nxt[A - 1] += p[A - 1]
            frac = 0.5122 if s == 'M' else 0.4878
            nxt[0] = births * frac * (1 - 0.5 * q[s][0])
            new[s] = np.maximum(nxt, 0)
        flows[y] = dict(births=births, deaths=deaths - 0 + 0, war=war_deaths, mig=mig, tfr=tfr, e0=e0t)
        pop = new
    return hist, flows


def indicators(hist, flows, y):
    M, F = hist[y]['M'], hist[y]['F']
    T = M + F
    tot = T.sum()
    cum = np.cumsum(T)
    med = float(np.searchsorted(cum, tot / 2))
    c14 = T[:15].sum() / tot
    w = T[15:65].sum() / tot
    o = T[65:].sum() / tot
    o75 = T[75:].sum() / tot
    o85 = T[85:].sum() / tot
    fl = flows[y]
    return dict(year=y, pop=tot, births=fl['births'], deaths=fl['deaths'], nat=fl['births'] - fl['deaths'],
                crude_birth=fl['births'] / tot * 1000, crude_death=fl['deaths'] / tot * 1000,
                tfr=fl['tfr'], e0=fl['e0'], median=med, p0_14=c14, p15_64=w, p65=o, p75=o75, p85=o85,
                oadr=o / w, tdr=(c14 + o) / w, sexratio=M.sum() / F.sum() * 100)
