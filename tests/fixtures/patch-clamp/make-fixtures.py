# Writes tiny ABF1 / ABF2 / ATF / Heka-ASCII test files and cross-reads them with pyabf (the independent reference).
# Run: PYTHONPATH=<dir with pyabf, numpy> python3 make-fixtures.py <out-dir>
# The ABF files are written from the documented header layouts, with made-up numbers (no real recording).
import struct, sys, json, os
import numpy as np
out = sys.argv[1]
os.makedirs(out, exist_ok=True)

def f32(x): return struct.pack('<f', x)

# ---- a made-up protocol: 3 epochs on DAC 0 (A hold, B step that rises 10 per sweep, C hold)
def make_signals(nsw, npts, nch, rng):
    """Raw int16 counts, shaped [sweep][point][channel]: a decaying step response on ch0, a slow wave on ch1."""
    raw = np.zeros((nsw, npts, nch), dtype='<i2')
    for s in range(nsw):
        t = np.arange(npts)
        step = ((t >= 40) & (t < 220)).astype(float) * (s + 1)
        raw[s, :, 0] = (800 * step * np.exp(-np.maximum(t - 40, 0) / 60.0) + rng.normal(0, 6, npts) - 1500).astype('<i2')
        if nch > 1: raw[s, :, 1] = (3000 * np.sin(t / 25.0 + s) + 900 + rng.normal(0, 4, npts)).astype('<i2')
    return raw

BLOCK = 512
EPS = [(1, -90.0, 0.0, 40, 0), (1, -80.0, 10.0, 180, 0), (1, -90.0, 0.0, 60, 0)]
def pad(b, n=BLOCK):
    return b + b'\0' * ((-len(b)) % n)

def abf2(path, nsw, npts, nch, mode=5, fmt=0, comp=0, seq_us=50.0, units=('pA', 'mV'), names=('Im', 'Vm'), adc=None, epochs=True, truncate_sweeps=0, version=(0, 6, 0, 2), raw=None, eprows=None, hold=-90.0):
    rng = np.random.default_rng(7)
    raw = make_signals(nsw, npts, nch, rng) if raw is None else raw
    eprows = eprows or EPS
    if fmt == 1: dat = (raw.astype('<f4') * 0.01).tobytes()
    else: dat = raw.tobytes()
    if truncate_sweeps: dat = dat[: len(dat) - truncate_sweeps * npts * nch * (4 if fmt else 2)]
    # strings: pre-amble, then (1-based) creator, protocol path, comment, then names and units
    strs = ['clampex', 'C:\\protocols\\steps.pro', 'made-up test file'] + list(names[:nch]) + list(units[:nch]) + ['DAC0', 'mV']
    sb = b'junk\0\0' + b'\0'.join(s.encode('latin1') for s in strs) + b'\0'
    # layout (blocks of 512): 0 header, 1 protocol, 2 ADC, 3 DAC, 4 epoch digital, 5 epoch-per-DAC, 6 strings, 7+ data
    secs = {}
    def put(off, block, size, count): secs[off] = struct.pack('<IIq', block, size, count)
    put(76, 1, 512, 1); put(92, 2, 128, nch); put(108, 3, 256, 1); put(124, 4, 32, len(eprows)); put(156, 5, 48, len(eprows))
    put(220, 6, len(sb), 1)
    nsyn = nsw if mode != 3 else 0
    syn = b''.join(struct.pack('<ii', s * npts * nch, npts * nch) for s in range(nsyn))
    synpad = pad(syn) if syn else b''
    put(316, 7 if syn else 0, 8, nsyn)
    data_block = 7 + len(synpad) // 512
    put(236, data_block, 4 if fmt else 2, nsw * npts * nch if mode != 3 else npts * nch)
    hdr = bytearray(512)
    hdr[0:4] = b'ABF2'; hdr[4:8] = bytes(version); struct.pack_into('<I', hdr, 8, 512)
    struct.pack_into('<I', hdr, 12, nsw if mode != 3 else 1)
    struct.pack_into('<I', hdr, 16, 20261208); struct.pack_into('<I', hdr, 20, 45296000)
    struct.pack_into('<H', hdr, 28, 1); struct.pack_into('<H', hdr, 30, fmt)
    hdr[56:60] = bytes((3, 1, 0, 11)); struct.pack_into('<I', hdr, 60, 1); struct.pack_into('<I', hdr, 72, 2)
    for off, b in secs.items(): hdr[off:off + 16] = b
    prot = bytearray(512)
    struct.pack_into('<h', prot, 0, mode); struct.pack_into('<f', prot, 2, seq_us); prot[6] = comp
    struct.pack_into('<i', prot, 22, npts * nch); struct.pack_into('<i', prot, 30, nsw)
    struct.pack_into('<f', prot, 62, 0.5)
    struct.pack_into('<f', prot, 110, 10.0); struct.pack_into('<f', prot, 114, 10.0)
    struct.pack_into('<i', prot, 118, 32768); struct.pack_into('<i', prot, 122, 32768)
    struct.pack_into('<i', prot, 132, 3)
    a = adc or [dict(isf=2.0, sg=1.0, pg=2.0, io=0.5, so=0.25, tel=0, tg=1.0), dict(isf=0.1, sg=1.0, pg=1.0, io=0.0, so=0.0, tel=1, tg=5.0)]
    adcs = bytearray(128 * nch)
    for i in range(nch):
        e = bytearray(128); p = a[i]
        struct.pack_into('<h', e, 0, i); struct.pack_into('<h', e, 2, p['tel']); struct.pack_into('<f', e, 6, p['tg'])
        struct.pack_into('<h', e, 24, i); struct.pack_into('<h', e, 26, i); struct.pack_into('<f', e, 28, p['pg'])
        struct.pack_into('<f', e, 40, p['isf']); struct.pack_into('<f', e, 44, p['io']); struct.pack_into('<f', e, 48, p['sg']); struct.pack_into('<f', e, 52, p['so'])
        struct.pack_into('<i', e, 74, 4 + i); struct.pack_into('<i', e, 78, 4 + nch + i)
        adcs[128 * i:128 * i + 128] = e
    dac = bytearray(256)
    struct.pack_into('<h', dac, 0, 0); struct.pack_into('<f', dac, 12, hold)
    struct.pack_into('<i', dac, 24, 4 + 2 * nch); struct.pack_into('<i', dac, 28, 5 + 2 * nch)
    struct.pack_into('<h', dac, 40, 1 if epochs else 0); struct.pack_into('<h', dac, 42, 1); struct.pack_into('<h', dac, 44, 0)
    ep = bytearray(48 * len(eprows))
    for k, (t, lvl, inc, dur, dinc) in enumerate(eprows):
        struct.pack_into('<hhh', ep, 48 * k, k, 0, t); struct.pack_into('<ff', ep, 48 * k + 6, lvl, inc); struct.pack_into('<ii', ep, 48 * k + 14, dur, dinc)
    body = pad(bytes(hdr)) + pad(bytes(prot)) + pad(bytes(adcs)) + pad(bytes(dac)) + pad(b'\0' * 96) + pad(bytes(ep)) + pad(sb) + synpad + dat
    open(path, 'wb').write(body)

def abf1(path, nsw, npts, nch, mode=5, seq=(0, 3), units=('pA', 'mV'), names=('Im', 'Vm'), raw=None, eprows=None, scale=None, interval_us=25.0, dacunit='mV'):
    rng = np.random.default_rng(11)
    raw = make_signals(nsw, npts, nch, rng) if raw is None else raw
    eprows = eprows or [(t, l, i, d) for (t, l, i, d, _) in EPS]
    h = bytearray(6144)
    h[0:4] = b'ABF '; struct.pack_into('<f', h, 4, 1.8); struct.pack_into('<h', h, 8, mode)
    struct.pack_into('<i', h, 10, nsw * npts * nch if mode != 3 else npts * nch); struct.pack_into('<h', h, 14, 0)
    struct.pack_into('<i', h, 16, nsw if mode != 3 else 1); struct.pack_into('<i', h, 20, 20261208); struct.pack_into('<i', h, 24, 45296)
    struct.pack_into('<f', h, 32, 1.8); struct.pack_into('<h', h, 36, 1); struct.pack_into("<i", h, 40, 12); struct.pack_into("<h", h, 100, 0)
    struct.pack_into('<h', h, 120, nch); struct.pack_into('<f', h, 122, interval_us)  # 25 us per sample, per channel 50 us for 2 channels
    struct.pack_into('<i', h, 138, npts * nch); struct.pack_into('<i', h, 146, nsw)
    struct.pack_into('<f', h, 244, 10.0); struct.pack_into('<f', h, 248, 10.0); struct.pack_into('<i', h, 252, 32768); struct.pack_into('<i', h, 256, 32768)
    h[294:294 + 10] = b'clampex   '[:10]; h[310:310 + 17] = b'made-up test file'
    for i in range(nch):
        struct.pack_into('<h', h, 410 + 2 * i, seq[i]); struct.pack_into('<h', h, 378 + 2 * seq[i], seq[i])
        h[442 + 10 * seq[i]:442 + 10 * seq[i] + 10] = names[i].ljust(10).encode(); h[602 + 8 * seq[i]:602 + 8 * seq[i] + 8] = units[i].ljust(8).encode()
    for s in range(16):
        struct.pack_into('<f', h, 730 + 4 * s, 1.0); struct.pack_into('<f', h, 922 + 4 * s, 1.0); struct.pack_into('<f', h, 1050 + 4 * s, 1.0)
    if scale is None: struct.pack_into('<f', h, 730 + 4 * seq[0], 2.0); struct.pack_into('<f', h, 922 + 4 * seq[0], 0.5); struct.pack_into('<f', h, 986 + 4 * seq[0], 0.75); struct.pack_into('<f', h, 1114 + 4 * seq[0], 0.25)
    else: struct.pack_into('<f', h, 922 + 4 * seq[0], scale)
    struct.pack_into('<h', h, 1440, 0); h[1306:1316] = b'DAC 0     '; h[1346:1354] = dacunit.ljust(8).encode()
    struct.pack_into('<hh', h, 2296, 1, 0); struct.pack_into('<hh', h, 2300, 1, 0); struct.pack_into('<hh', h, 2304, 0, 0)
    for k, (t, lvl, inc, dur) in enumerate(eprows):
        struct.pack_into('<h', h, 2308 + 2 * k, t); struct.pack_into('<f', h, 2348 + 4 * k, lvl); struct.pack_into('<f', h, 2428 + 4 * k, inc)
        struct.pack_into('<i', h, 2508 + 4 * k, dur)
    open(path, 'wb').write(bytes(h) + raw.tobytes())

abf2(f'{out}/ep2.abf', 6, 300, 2)                                  # episodic, 2 channels, scaled int16
abf2(f'{out}/ep2f.abf', 3, 300, 1, fmt=1, units=('pA',), names=('Im',))   # float32 data
abf2(f'{out}/gf2.abf', 1, 1000, 1, mode=3, units=('nA',), names=('Im',), epochs=False, adc=[dict(isf=1.0, sg=1.0, pg=1.0, io=0.0, so=0.0, tel=0, tg=1.0)])
abf1(f'{out}/ep1.abf', 5, 300, 2)                                  # episodic, 2 channels, sampling order 0,3
abf1(f'{out}/gf1.abf', 1, 500, 1, mode=3, seq=(2,), units=('pA',), names=('Im',))
abf2(f'{out}/cut2.abf', 6, 300, 2, truncate_sweeps=0)             # replaced below: header says 6 sweeps, file holds fewer
open(f'{out}/cut2.abf', 'wb').write(open(f'{out}/ep2.abf', 'rb').read()[:-(300 * 2 * 2 * 2 + 100)])
abf2(f'{out}/comp2.abf', 2, 100, 1, comp=1, units=('pA',), names=('Im',))

# files made from the tool's own made-up examples (examples.json from the tool: sweeps, dt in ms), so the whole analysis can be run from a file
if len(sys.argv) > 2:
    ex = json.load(open(sys.argv[2]))
    def counts(sw, isf):  # pA or mV to int16 counts with ADC range 10 V
        return np.round(np.array(sw)[:, :, None] * isf * 32768 / 10).astype('<i2')
    v = ex['vc']; n = len(v['sweeps'][0])
    abf2(f'{out}/vc-example.abf', len(v['sweeps']), n, 1, units=('pA',), names=('Im',), adc=[dict(isf=0.01, sg=1.0, pg=1.0, io=0.0, so=0.0, tel=0, tg=1.0)],
         raw=counts(v['sweeps'], 0.01), seq_us=v['dt'] * 1000, eprows=[(1, -90.0, 0.0, 200 - n // 64, 0), (1, -80.0, 10.0, 600, 0), (1, -90.0, 0.0, 200, 0)])
    c = ex['cc']; n = len(c['sweeps'][0])
    abf1(f'{out}/cc-example.abf', len(c['sweeps']), n, 1, units=('mV',), names=('Vm',), seq=(0,), raw=counts(c['sweeps'], 0.01), scale=0.01, interval_us=c['dt'] * 1000, dacunit='pA',
         eprows=[(1, 0.0, 0.0, 400 - n // 64), (1, -40.0, 20.0, 2000), (1, 0.0, 0.0, 600)])

# text files, made up
t = np.arange(0, 20, 0.05)
cols = [np.round(-50 + (k + 1) * 30 * np.exp(-np.maximum(t - 5, 0) / 4) * (t > 5), 3) for k in range(3)]
with open(f'{out}/ep.atf', 'w', newline='') as f:
    f.write('ATF\t1.0\n4\t4\n"AcquisitionMode=Episodic Stimulation"\n"Comment=made-up test file"\n"YTop=2000,2000,2000"\n"Signals="\t"Im"\t"Im"\t"Im"\n')
    f.write('"Time (s)"\t"Trace #1 (pA)"\t"Trace #2 (pA)"\t"Trace #3 (pA)"\n')
    for i in range(len(t)): f.write(f'{t[i]/1000:.6f}\t' + '\t'.join(f'{c[i]:.3f}' for c in cols) + '\n')
with open(f'{out}/ep.asc', 'w', newline='') as f:
    f.write('"Index";"Time[s]";"Imon-1[A]";"Imon-1[A]";"Imon-1[A]"\n')
    for i in range(len(t)): f.write(f'{i};{t[i]/1000:.6f};' + ';'.join(f'{c[i]*1e-12:.6e}' for c in cols) + '\n')

# ---- cross-read with pyabf
import pyabf
ref = {}
def rle(c):
    runs = []
    for x in c:
        x = float('%.6f' % x)
        if runs and runs[-1][0] == x: runs[-1][1] += 1
        else: runs.append([x, 1])
    return runs
for n in ['ep2', 'ep2f', 'gf2', 'ep1', 'gf1'] :
    a = pyabf.ABF(f'{out}/{n}.abf')
    r = dict(version=a.abfVersionString, rate=a.dataRate, sweeps=a.sweepCount, points=a.sweepPointCount, channels=a.channelCount, names=list(a.adcNames), units=list(a.adcUnits), mode=int(a.nOperationMode), data=[], cmd=[])
    for ch in range(a.channelCount):
        rows = []
        for s in range(a.sweepCount):
            a.setSweep(s, channel=ch); rows.append([float('%.8g' % x) for x in a.sweepY])
        r['data'].append(rows)
    for s in range(a.sweepCount):
        a.setSweep(s, channel=0); r['cmd'].append(rle(a.sweepC))
    ref[n] = r
a = pyabf.ATF(f'{out}/ep.atf')
if len(sys.argv) > 2:
    for n in ['vc-example', 'cc-example']:
        b = pyabf.ABF(f'{out}/{n}.abf'); b.setSweep(4); print(n, b.sweepCount, b.sweepPointCount, b.dataRate, b.adcUnits, b.sweepY[:3], list(b.sweepC[[0, 100, 300, 700]]))
ref['atf'] = dict(rate=a.dataRate, sweeps=a.sweepCount, points=a.sweepPointCount, channels=a.channelCount, data=[[float('%.8g' % x) for x in a.data[k]] for k in range(a.sweepCount * a.channelCount)], x=[float('%.8g' % x) for x in a.dataX[:5]])
json.dump(ref, open(f'{out}/ref.json', 'w'), separators=(',', ':'))
print({k: (v['sweeps'], v['points'], v['channels'], v['rate']) for k, v in ref.items()})
