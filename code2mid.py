#!/usr/bin/env python3
"""Little Melody code -> MIDI file.   python3 code2mid.py code.txt song.mid
Header: MM1 bpm swing bars climb repeat order. Then one line per instrument, then "end <check>".
A note is 4 characters: step (0-f), pitch (2, base 36), length (base 62). "/" splits bars, ";" splits parts A-D, "=" repeats the bar before."""
import sys, struct
A62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
GM = dict(bass=38, lead=81, pad=89, bell=9, guitar=24, organ=16, flute=75, piano=0, strings=48, brass=61, accordion=21, cimbalom=15, sample=0, drums=0)
PADS = [36, 38, 39, 42, 46, 45, 56, 70]

def vl(n):
    o = [n & 127]
    while n > 127:
        n >>= 7
        o.insert(0, n & 127 | 128)
    return bytes(o)

def convert(text):
    lines = [l.strip() for l in text.strip().splitlines() if l.strip() and not l.strip().startswith("```")]
    i = next(k for k, l in enumerate(lines) if l.startswith("MM1 "))
    j = next(k for k, l in enumerate(lines) if k > i and l.startswith("end "))
    body, h = "\n".join(lines[i:j]), 7
    for c in body:
        h = (h * 31 + ord(c)) % 1000003
    if h != int(lines[j].split()[1]):
        sys.exit("The code does not match its check number: a character was lost or changed. Copy it again.")
    _, bpm, swing, bars, climb, loops, order = lines[i].split()
    bpm, swing, bars, climb, loops = map(int, (bpm, swing, bars, climb, loops))
    order, steps, tracks = ["ABCD".index(c) for c in order], bars * 16, []
    for l in lines[i + 1:j]:
        inst, rest = l.split(":", 1)
        parts = []
        for p in rest.split(";"):
            notes, was = [], ""
            for b, x in enumerate(p.split("/")):
                x = was if x == "=" else x
                was = x
                notes += [(b * 16 + A62.index(x[q]), int(x[q + 1:q + 3], 36), A62.index(x[q + 3])) for q in range(0, len(x), 4)]
            parts.append(notes)
        tracks.append((inst, parts))
    n = len(tracks)
    total = len(order) * loops + (n - 1 if climb else 0)
    us = round(6e7 / bpm)
    out = [b"\0\xff\x51\3" + us.to_bytes(3, "big") + b"\0\xff\x58\4\4\2\x18\x08\0\xff\x2f\0"]
    ch = 0
    for t, (inst, parts) in enumerate(tracks):
        drum = inst == "drums"
        if drum: c = 9
        else:
            if ch == 9: ch += 1
            c = ch
            ch += 1
        ev = []
        for k in range(total):
            if climb and t > k: continue
            v = round(100 * (.6 + .4 * min(1, k / max(1, n - 1)))) if climb else 100
            for s, p, ln in parts[order[k % len(order)]]:
                a = k * steps + s
                ev.append((a * 120 + (round(swing / 100 * .66 * 120) if s % 2 else 0), 1, PADS[p] if drum else p, v))
                ev.append(((k * steps + min(s + ln, steps)) * 120 - 6, 0, PADS[p] if drum else p, 0))
        ev.sort(key=lambda e: e[:2])
        name = inst.encode()
        d = b"\0\xff\3" + vl(len(name)) + name + (b"" if drum else bytes([0, 192 | c, GM.get(inst, 0)]))
        last = 0
        for x, on, p, v in ev:
            d += vl(max(0, x - last)) + bytes([(144 if on else 128) | c, p, v])
            last = x
        out.append(d + b"\0\xff\x2f\0")
    return b"MThd" + struct.pack(">IHHH", 6, 1, len(out), 480) + b"".join(b"MTrk" + struct.pack(">I", len(d)) + d for d in out)

if __name__ == "__main__":
    data = convert(open(sys.argv[1], encoding="utf-8").read())
    open(sys.argv[2], "wb").write(data)
    print("Saved", sys.argv[2], len(data), "bytes")
