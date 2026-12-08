"""Writes tiny Nikon ND2 (version 3, chunked) test files by hand from the documented layout, then reads each back with the
`nd2` Python package (if installed: PYTHONPATH=/tmp/pylib-c) and stores what that reader sees in nd2-truth.json.
Run: python3 make-nd2.py   (writes nd2-*.nd2 and nd2-truth.json next to this script)"""
import struct, zlib, json, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
MAGIC = 0x0ABECEDA
SIG = b"ND2 FILE SIGNATURE CHUNK NAME01!"
MAPSIG = b"ND2 CHUNK MAP SIGNATURE 0000001!"
FILEMAP = b"ND2 FILEMAP SIGNATURE NAME 0001!"

# ---- lite-variant encoder ----
def nm(name): return (name + "\0").encode("utf-16-le")
def item(t, name, payload): return bytes([t, len(name) + 1]) + nm(name) + payload
def i32(n, v): return item(2, n, struct.pack("<i", v))
def u32(n, v): return item(3, n, struct.pack("<I", v))
def u64(n, v): return item(5, n, struct.pack("<Q", v))
def dbl(n, v): return item(6, n, struct.pack("<d", v))
def boo(n, v): return item(1, n, bytes([1 if v else 0]))
def st(n, v): return item(8, n, (v + "\0").encode("utf-16-le"))
def ba(n, b): return item(9, n, struct.pack("<Q", len(b)) + bytes(b))
def lvl(name, children):
    body = b"".join(children); head = 2 + len(nm(name)) + 12
    offs = []; p = head
    for c in children: offs.append(p); p += len(c)
    return bytes([11, len(name) + 1]) + nm(name) + struct.pack("<IQ", len(children), head + len(body)) + body + b"".join(struct.pack("<Q", o) for o in offs)

def chunk(name, data, pad_name=None):
    nb = name.encode() if isinstance(name, str) else name
    nb = nb + b"\0" * ((pad_name or len(nb)) - len(nb))
    return struct.pack("<IIQ", MAGIC, len(nb), len(data)) + nb + data

def loop(etype, pars, nxt=None):
    ch = [i32("eType", etype), lvl("uLoopPars", pars)]
    if nxt is not None: ch.append(lvl("ppNextLevelEx", [lvl("", nxt)]))
    return ch

def build(path, arr, *, T=1, Z=1, P=1, names=None, comp_zlib=False, lossy=False, px_um=0.325, dz=0.5, dperiod=2000.0,
          bits=None, truncate_map=False, tail_missing=0, wb_pad=0, order="TZP"):
    """arr: dict frame (t,z,p) -> array (H, W, C). order lists loops outermost to innermost."""
    first = arr[(0, 0, 0)]; H, W, C = first.shape; dt = first.dtype; bpc = dt.itemsize * 8
    if names is None: names = [""] if (C == 1 or C == 3) else [""] * C
    wb = W * C * dt.itemsize + wb_pad
    attrs = lvl("SLxImageAttributes", [u32("uiWidth", W), u32("uiWidthBytes", wb), u32("uiHeight", H), u32("uiComp", C),
        u32("uiBpcInMemory", bpc), u32("uiBpcSignificant", bpc), u32("uiSequenceCount", T * Z * P),
        u32("eCompression", 1 if lossy else (0 if comp_zlib else 2))])
    counts = {"T": T, "Z": Z, "P": P}
    def loop_of(a):
        if a == "T": return 1, [u32("uiCount", T), dbl("dStart", 0.0), dbl("dPeriod", dperiod), dbl("dDuration", dperiod * T), dbl("dAvgPeriodDiff", dperiod)]
        if a == "Z": return 4, [u32("uiCount", Z), dbl("dZLow", 0.0), dbl("dZHigh", dz * (Z - 1)), dbl("dZStep", dz), dbl("dZHome", 0.0), boo("bZInverted", False), i32("iType", 0)]
        return 2, [u32("uiCount", P), boo("bUseZ", False), lvl("Points", [lvl("", [dbl("dPosX", 100.0 * i), dbl("dPosY", 5.0 * i), dbl("dPosZ", 0.0), st("dPosName", f"Pos{i+1}")]) for i in range(P)])]
    act = [a for a in order if counts[a] > 1 or a == "T" and False]
    chain = None
    for a in reversed(act):
        et, pars = loop_of(a); chain = loop(et, pars, chain)
    exp = lvl("SLxExperiment", chain) if chain else lvl("SLxExperiment", [i32("eType", 0)])
    planes = lvl("sPlaneNew", [lvl(f"a{i}", [st("sDescription", n), u32("uiColor", 0xFF00FF00 >> (8 * i) & 0xFFFFFFFF), u32("uiCompCount", C if len(names) == 1 else 1),
        lvl("pFluorescentProbe", [lvl("m_ExcitationSpectrum", [u32("uiCount", 1), lvl("pPoint", [lvl("Point0", [dbl("dTValue", 1.0), dbl("dWavelength", 488.0 + 40 * i), i32("eType", 0)])])]),
                                  lvl("m_EmissionSpectrum", [u32("uiCount", 1), lvl("pPoint", [lvl("Point0", [dbl("dTValue", 1.0), dbl("dWavelength", 520.0 + 40 * i), i32("eType", 0)])])])])]) for i, n in enumerate(names)]) if names else None
    pic = lvl("SLxPictureMetadata", [dbl("dCalibration", px_um), boo("bCalibrated", px_um > 0), dbl("dObjectiveMag", 40.0)] +
              ([lvl("sPicturePlanes", [u32("uiCount", len(names)), planes])] if names else []))
    out = bytearray(); offs = {}
    def add(name, data, pad=None):
        offs[name] = len(out); out.extend(chunk(name, data, pad))
    out.extend(chunk(SIG, b"Ver3.0" + b"\0" * 58))
    add("ImageAttributesLV!", attrs); add("ImageMetadataSeqLV|0!", pic); add("ImageMetadataLV!", exp)
    times = []
    for k in range(T * Z * P):
        # outermost loop varies slowest
        idx = {}; rem = k
        for a in reversed(act): idx[a] = rem % counts[a]; rem //= counts[a]
        key = (idx.get("T", 0), idx.get("Z", 0), idx.get("P", 0))
        if k >= T * Z * P - tail_missing: continue
        pix = np.ascontiguousarray(arr[key]).astype(arr[key].dtype)
        rows = pix.reshape(H, W * C).tobytes() if not wb_pad else b"".join(pix.reshape(H, W * C)[y].tobytes() + b"\xEE" * wb_pad for y in range(H))
        t_ms = idx.get("T", 0) * dperiod + idx.get("Z", 0) * 10 + idx.get("P", 0) * 50
        times.append(t_ms)
        body = struct.pack("<d", t_ms) + (zlib.compress(rows) if comp_zlib else rows)
        add(f"ImageDataSeq|{k}!", body, None if comp_zlib else 4072)
    add("CustomData|AcqTimesCache!", struct.pack(f"<{len(times)}d", *times) + b"\0" * 8 * (T * Z * P - len(times)))
    fm_pos = len(out)
    ent = b"".join(n.encode() + struct.pack("<QQ", o, 0) for n, o in offs.items()) + MAPSIG + struct.pack("<QQ", 0, 0)
    out.extend(chunk(FILEMAP, ent))
    if not truncate_map: out.extend(MAPSIG + struct.pack("<Q", fm_pos))
    open(path, "wb").write(out)

def volume(T, Z, P, C, H, W, dtype, scale=1):
    a = {}
    for p in range(P):
        for t in range(T):
            for z in range(Z):
                y, x, c = np.mgrid[0:H, 0:W, 0:C]
                v = (c * 1000 + z * 100 + t * 30 + p * 500 + y * 7 + x * 3) * scale
                a[(t, z, p)] = v.astype(dtype)
    return a

def main():
    H, W = 8, 12
    files = {}
    def mk(name, **kw):
        files[name] = kw
    # 1. (zlib) 2 channels x 3 z x 2 t, 16-bit, uncompressed, with channel names
    a = volume(2, 3, 1, 2, H, W, np.uint16)
    build(f"{HERE}/nd2-c2z3t2-u16.nd2", a, T=2, Z=3, names=["DAPI", "GFP"], comp_zlib=True); files["nd2-c2z3t2-u16"] = a
    # 2. 1 channel, 3 time points, 8-bit, zlib (lossless), row padding of 4 bytes
    a = volume(3, 1, 1, 1, H, W, np.uint8)
    build(f"{HERE}/nd2-t3-u8-zlib.nd2", a, T=3, comp_zlib=True, dperiod=1500.0, px_um=0.5); files["nd2-t3-u8-zlib"] = a
    # 3. 32-bit float, single plane, no calibration
    a = volume(1, 1, 1, 1, H, W, np.float32, scale=0.25)
    build(f"{HERE}/nd2-f32.nd2", a, px_um=0); files["nd2-f32"] = a
    # 4. two stage positions x 2 time points, 16-bit, row padding
    a = volume(1, 1, 2, 1, H, W, np.uint16)
    build(f"{HERE}/nd2-p2.nd2", a, P=2, wb_pad=6); files["nd2-p2"] = a
    a = volume(2, 1, 2, 1, H, W, np.uint16)
    build(f"{HERE}/nd2-p2t2-u16-zlib.nd2", a, T=2, P=2, order="PT", comp_zlib=True); files["nd2-p2t2"] = a
    # 5. RGB 8-bit camera picture
    a = volume(1, 1, 1, 3, H, W, np.uint8)
    build(f"{HERE}/nd2-rgb.nd2", a); files["nd2-rgb"] = a
    # 6. refusals: lossy, no chunk map, an acquisition stopped early (last frame missing)
    a = volume(1, 2, 1, 1, H, W, np.uint16)
    build(f"{HERE}/nd2-lossy.nd2", a, Z=2, lossy=True, comp_zlib=True)
    build(f"{HERE}/nd2-nomap.nd2", a, Z=2, truncate_map=True, comp_zlib=True)
    build(f"{HERE}/nd2-short.nd2", a, Z=2, tail_missing=1, comp_zlib=True)
    # 7. old JPEG 2000 style header
    open(f"{HERE}/nd2-old-jp2.nd2", "wb").write(bytes.fromhex("0000000c6a5020200d0a870a") + b"\0" * 200)

    truth = {}
    try:
        sys.path.insert(0, "/tmp/pylib-c"); import nd2
    except Exception as e:
        print("nd2 package not available:", e); nd2 = None
    if nd2:
        for n in ["nd2-c2z3t2-u16", "nd2-t3-u8-zlib", "nd2-f32", "nd2-p2", "nd2-p2t2-u16-zlib", "nd2-rgb", "nd2-short"]:
            with nd2.ND2File(f"{HERE}/{n}.nd2") as f:
                d = f.asarray()
                truth[n] = {"sizes": dict(f.sizes), "dtype": str(f.dtype), "voxel": list(f.voxel_size()), "shape": list(d.shape),
                            "channels": [c.channel.name for c in f.metadata.channels] if f.metadata and f.metadata.channels else [],
                            "data": d.reshape(-1).astype(float).tolist()}
    json.dump(truth, open(f"{HERE}/nd2-truth.json", "w"))
    for n in sorted(os.listdir(HERE)):
        if n.endswith(".nd2"): print(n, os.path.getsize(f"{HERE}/{n}"))
main()
