"""Writes tiny Leica LIF test files by hand from the documented layout (0x70 header, UTF-16 XML, one memory block per image),
then reads them back with the `readlif` Python package (if installed: PYTHONPATH=/tmp/pylib-c) into lif-truth.json.
Run: python3 make-lif.py   (writes lif-*.lif and lif-truth.json next to this script)"""
import struct, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))

def esc(s): return s.replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")

def image_xml(name, mem_id, size, W, H, C, Z, T, bps, px_um, dz_um, dt_s, luts, dyes=None, order="CZT", float32=False, extra_dims=""):
    plane = W * H * bps
    inc = {"C": plane, "Z": plane * C, "T": plane * C * Z}
    if order == "ZCT": inc = {"Z": plane, "C": plane * Z, "T": plane * C * Z}
    ch = "".join(f'<ChannelDescription DataType="{1 if float32 else 0}" ChannelTag="{i}" Resolution="{bps*8 if bps<4 else 32}" NameOfMeasuredQuantity="" Min="0" Max="{256**bps-1}" Unit="" LUTName="{luts[i]}" IsLUTInverted="0" BytesInc="{i*inc["C"]}" BitInc="0"/>' for i in range(C))
    dims = f'<DimensionDescription DimID="1" NumberOfElements="{W}" Origin="0" Length="{(W-1)*px_um*1e-6:.9e}" Unit="m" BitInc="0" BytesInc="{bps}"/>'
    dims += f'<DimensionDescription DimID="2" NumberOfElements="{H}" Origin="0" Length="{(H-1)*px_um*1e-6:.9e}" Unit="m" BitInc="0" BytesInc="{W*bps}"/>'
    if Z > 1: dims += f'<DimensionDescription DimID="3" NumberOfElements="{Z}" Origin="0" Length="{(Z-1)*dz_um*1e-6:.9e}" Unit="m" BitInc="0" BytesInc="{inc["Z"]}"/>'
    if T > 1: dims += f'<DimensionDescription DimID="4" NumberOfElements="{T}" Origin="0" Length="{(T-1)*dt_s:.9e}" Unit="s" BitInc="0" BytesInc="{inc["T"]}"/>'
    dims += extra_dims
    att = ""
    if dyes: att = '<Attachment Name="HardwareSetting"><ATLConfocalSettingDefinition><Spectro>' + "".join(f'<MultiBand Channel="{i+1}" LeftWorld="410" RightWorld="480" DyeName="{d}"/>' for i, d in enumerate(dyes)) + '</Spectro></ATLConfocalSettingDefinition></Attachment>'
    return (f'<Element Name="{esc(name)}"><Data><Image TextDescription=""><ImageDescription><Channels>{ch}</Channels><Dimensions>{dims}</Dimensions></ImageDescription>{att}'
            f'<TimeStampList NumberOfTimeStamps="{Z*T*C}"/></Image></Data><Memory Size="{size}" MemoryBlockID="{mem_id}"/><Children/></Element>')

def pack(a, c, z, t, order, C, Z, T, dtype):
    return None

def build(path, images, folder=None, truncate=0, big_len=False):
    """images: list of dict(name, arr[T][Z][C] -> (H,W) arrays, xml params). Returns nothing."""
    els = []; blobs = []
    for k, im in enumerate(images):
        a = im["data"]  # dict (t,z,c) -> 2-D
        T = im["T"]; Z = im["Z"]; C = im["C"]; dt = im["dtype"]; bps = dt.itemsize; W = a[(0,0,0)].shape[1]; H = a[(0,0,0)].shape[0]
        plane = W * H * bps; order = im.get("order", "CZT")
        buf = bytearray(plane * C * Z * T)
        for (t, z, c), arr in a.items():
            if order == "CZT": o = ((t * Z + z) * C + c) * plane
            else: o = ((t * C + c) * Z + z) * plane
            buf[o:o + plane] = np.ascontiguousarray(arr).astype(dt).tobytes()
        blobs.append(bytes(buf))
        els.append(image_xml(im["name"], f"MemBlock_{k+1}", len(buf), W, H, C, Z, T, bps, im["px"], im.get("dz", 0), im.get("dt", 0), im["luts"], im.get("dyes"), order, dt.kind == "f", im.get("extra", "")))
    inner = "".join(els)
    if folder: inner = f'<Element Name="{folder}"><Data><Collection/></Data><Memory Size="0" MemoryBlockID="MemBlock_0"/><Children>{inner}</Children></Element>'
    xml = f'<?xml version="1.0" encoding="utf-8"?><LMSDataContainerHeader Version="2"><Element Name="proj.lif"><Data><Collection/></Data><Memory Size="0" MemoryBlockID="MemBlock_0"/><Children>{inner}</Children></Element></LMSDataContainerHeader>'
    xb = xml.encode("utf-16-le")
    out = bytearray(b"\x70\x00\x00\x00" + struct.pack("<I", 1 + 4 + len(xb)) + b"\x2a" + struct.pack("<I", len(xml)) + xb)
    for k, b in enumerate(blobs):
        d = f"MemBlock_{k+1}".encode("utf-16-le")
        if truncate and k == len(blobs) - 1: b = b[:len(b) - truncate]
        ln = struct.pack("<Q", len(b)) if big_len else struct.pack("<I", len(b))
        out += b"\x70\x00\x00\x00" + struct.pack("<I", 10 + len(d)) + b"\x2a" + ln + b"\x2a" + struct.pack("<I", len(d) // 2) + d + b
    open(path, "wb").write(out)

def vol(T, Z, C, H, W, dtype, off=0):
    a = {}
    for t in range(T):
        for z in range(Z):
            for c in range(C):
                y, x = np.mgrid[0:H, 0:W]
                a[(t, z, c)] = ((c * 1000 + z * 100 + t * 30 + y * 7 + x * 3 + off) % (255 if dtype == np.uint8 else 60000)).astype(dtype)
    return a

def main():
    H, W = 8, 12
    A = dict(name="Series001", T=2, Z=3, C=2, dtype=np.dtype("<u2"), px=0.325, dz=0.5, dt=2.0, luts=["Blue", "Green"], dyes=["DAPI", "Alexa 488"], data=vol(2, 3, 2, H, W, np.uint16))
    B = dict(name="Series002", T=1, Z=1, C=1, dtype=np.dtype("u1"), px=1.5, luts=["Gray"], data=vol(1, 1, 1, H, W, np.uint8, 5))
    Cc = dict(name="Series003", T=1, Z=2, C=2, dtype=np.dtype("<u2"), px=0.2, dz=1.0, luts=["Red", "Green"], order="ZCT", data=vol(1, 2, 2, H, W, np.uint16, 9))
    build(f"{HERE}/lif-czt-u16.lif", [A])
    build(f"{HERE}/lif-multi.lif", [B, A, Cc], folder="Folder A")
    build(f"{HERE}/lif-zct-order.lif", [Cc])
    build(f"{HERE}/lif-bigblock.lif", [B], big_len=True)
    F = dict(name="Float", T=1, Z=1, C=1, dtype=np.dtype("<f4"), px=0.1, luts=["Gray"], data={(0,0,0): (vol(1,1,1,H,W,np.uint16)[(0,0,0)] / 8).astype(np.float32)})
    build(f"{HERE}/lif-f32.lif", [F])
    build(f"{HERE}/lif-truncated.lif", [A], truncate=1000)
    mosaic = dict(B, name="Mosaic", extra='<DimensionDescription DimID="10" NumberOfElements="4" Origin="0" Length="3" Unit="" BitInc="0" BytesInc="9999"/>')
    build(f"{HERE}/lif-mosaic.lif", [mosaic])
    truth = {}
    try:
        sys.path.insert(0, "/tmp/pylib-c"); from readlif.reader import LifFile
    except Exception as e:
        print("readlif not available", e); LifFile = None
    if LifFile:
        for n in ["lif-czt-u16", "lif-multi", "lif-bigblock"]:
            try: lf = LifFile(f"{HERE}/{n}.lif")
            except Exception as e: print(n, "readlif failed:", e); continue
            res = []
            for im in lf.get_iter_image():
                planes = []
                for t in range(im.dims.t):
                    for z in range(im.dims.z):
                        for c in range(im.channels):
                            planes.append(np.array(im.get_frame(z=z, t=t, c=c)).reshape(-1).astype(float).tolist())
                res.append({"name": im.name, "dims": list(im.dims)[:4], "channels": im.channels, "scale": [None if s is None else s for s in im.scale], "bit_depth": list(im.bit_depth), "planes": planes})
            truth[n] = res
    json.dump(truth, open(f"{HERE}/lif-truth.json", "w"))
    # the generator's own truth for every file (channel x slice x time order = planes as the reader should return them)
    own = {}
    for n, ims in {"lif-czt-u16": [A], "lif-multi": [B, A, Cc], "lif-zct-order": [Cc], "lif-bigblock": [B], "lif-f32": [F]}.items():
        own[n] = [{"name": im["name"], "planes": [im["data"][(t, z, c)].reshape(-1).astype(float).tolist() for t in range(im["T"]) for z in range(im["Z"]) for c in range(im["C"])]} for im in ims]
    json.dump(own, open(f"{HERE}/lif-own-truth.json", "w"))
    for n in sorted(os.listdir(HERE)):
        if n.endswith(".lif"): print(n, os.path.getsize(f"{HERE}/{n}"))
main()
