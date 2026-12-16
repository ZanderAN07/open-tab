"""Rebuild the OpenTab SF3 from the two licensed banks in public/soundfont.

Needs Python 3, numpy, scipy and soundfile (libsndfile with Vorbis).
Reuse compressed streams for the backing instruments. Render lead samples
from clean guitar with an oversampled preamp and loop crossfade. See THIRD_PARTY_NOTICES.md for attribution.
"""

from pathlib import Path
from struct import pack, unpack_from, iter_unpack

ROOT = Path(__file__).resolve().parents[1] / "public"


def read_chunk(data, key):
    start = data.index(key) + 8
    (size,) = unpack_from("<I", data, start - 4)
    return data[start : start + size]


def chunk(key, data):
    return key + pack("<I", len(data)) + data + bytes(len(data) % 2)


def rows(data, key, fmt):
    return list(iter_unpack("<" + fmt, read_chunk(data, key)))


def table(key, fmt, items):
    return chunk(key, b"".join(pack("<" + fmt, *row) for row in items))


base = (ROOT / "soundfont/sonivox.sf3").read_bytes()
studio = (ROOT / "soundfont/MuseScore_General.sf3").read_bytes()
source = read_chunk(studio, b"smpl")
pcm = bytearray(read_chunk(base, b"smpl"))
header = "20sIIIIIBbHH"
samples = rows(base, b"shdr", header)[:-1]
originals = rows(studio, b"shdr", header)
instruments = rows(base, b"inst", "20sH")[:-1]
bags = rows(base, b"ibag", "HH")[:-1]
gens = rows(base, b"igen", "Hh")[:-1]
mod_end = len(read_chunk(base, b"imod")) // 10 - 1
presets = rows(base, b"pgen", "Hh")
addresses = {v: i for i, (op, v) in enumerate(presets) if op == 41}
copied = {}


def sample(index):
    if index not in copied:
        name, start, end, *params = originals[index]
        offset = len(pcm)
        pcm.extend(source[start:end])
        copied[index] = len(samples)
        samples.append((name, offset, len(pcm), *params))
    return copied[index]


def instrument(program, name):
    presets[addresses[program]] = (41, len(instruments))
    instruments.append((name, len(bags)))


def reamp(idx):
    # Oversample the preamp so its upper harmonics do not alias into the note.
    import io
    import numpy as np
    import soundfile as sf
    from scipy import signal

    name, start, end, left, right, rate, pitch, correction, link, kind = originals[idx]
    x, _ = sf.read(io.BytesIO(source[start:end]))
    y = signal.resample_poly(x, 4, 1)

    def filt(hz, order=2, mode="low"):
        return signal.sosfilt(
            signal.butter(order, hz, mode, fs=rate * 4, output="sos"), y
        )

    y = filt(95, mode="high")
    # Retain the low partials of the picked string before saturation.
    y = y + 1.2 * filt(850, 1)
    # Drive the decaying string harder as its high partials fade.
    t = np.arange(len(y)) / (rate * 4)
    gain = 2.8 + 3.6 * (1 - np.exp(-5 * t)) + 2.0 * t
    y = np.tanh(gain * (y + 0.18 * y * y))
    y = filt(80, mode="high")
    y = filt(4550, 4)
    y = 0.48 * y + 0.9 * filt(1250,1)
    y = signal.resample_poly(y, 1, 4)
    # Maintain a stable sustain across the sampled fret zones.
    rms = np.sqrt(signal.fftconvolve(y * y, np.ones(2000) / 2000, mode="same").clip(0))
    y = y * (0.24 / np.maximum(rms, 0.14)) ** 0.79
    # Smooth the transition into the source loop.
    n = min(128, (right - left) // 2)
    fade = np.linspace(0, 1, n)
    y[right - n : right] = y[right - n : right] * (1 - fade) + y[left - n : left] * fade
    buf = io.BytesIO()
    sf.write(buf, y.clip(-0.98, 0.98), rate, format="OGG", subtype="VORBIS")
    pcm.extend(buf.getvalue())
    samples.append(
        (
            b"OT Amp " + name,
            len(pcm) - len(buf.getvalue()),
            len(pcm),
            left,
            right,
            rate,
            pitch,
            correction,
            link,
            kind,
        )
    )
    return len(samples) - 1


def layer(
    indices, attenuation, cutoff, release, transient=False, muted=False, amp=False
):
    # Timecents for attack, hold, decay and release. The pick layer only
    # sounds at stronger velocities and fades before the sustained voice.
    keys = [originals[i][6] for i in indices]
    low = 0
    for j, idx in enumerate(indices):
        high = (keys[j] + keys[j + 1]) // 2 if j + 1 < len(keys) else 127
        bags.append((len(gens), mod_end))
        gens.append((43, low | (high << 8)))
        if transient:
            gens.append((44, 76 | (127 << 8)))
        gens.extend(
            [
                (8, cutoff),
                (34, -11200),
                (35, -7400 if transient else -2900),
                (36, -2200 if transient else 5200),
                (37, 1000 if transient else 155),
                (38, release),
                (48, attenuation),
                (54, 0 if muted else 1),
                (53, reamp(idx) if amp else sample(idx)),
            ]
        )
        low = high + 1


clean = [380, 382, 384, 386, 388, 407, 409, 411, 413, 415]
driven = [724, 718, 725, 727, 726, 723, 720, 719, 722, 721]
instrument(26, b"OT Neck")
layer([668, 665, 663, 671, 670, 666, 664, 585, 667, 672, 669, 673], 0, 11100, -2600)
instrument(27, b"OT Clean")
layer(clean, 10, 12400, -2450)
instrument(28, b"OT Muted")
layer([799, 801, 803, 805, 810, 813, 815, 785, 781, 675], 15, 11400, -5200, muted=True)
instrument(29, b"OT Crunch")
layer(clean, 36, 11800, -3150)
layer(driven, 64, 10900, -3350)
instrument(30, b"OT Lead")
layer(clean, 20, 11850, -2350, amp=True)
layer([668, 665, 663, 671, 670, 666, 664, 585, 667, 672, 669, 673], 37, 10400, -2850)
layer(clean, 48, 12200, -4000, transient=True)

instruments.append((b"EOI", len(bags)))
bags.append((len(gens), mod_end))
gens.append((0, 0))
samples.append((b"EOS", 0, 0, 0, 0, 0, 0, 0, 0, 0))
pdta = b"pdta" + b"".join(
    chunk(k, read_chunk(base, k)) for k in [b"phdr", b"pbag", b"pmod"]
)
pdta += table(b"pgen", "Hh", presets) + table(b"inst", "20sH", instruments)
pdta += table(b"ibag", "HH", bags) + chunk(b"imod", read_chunk(base, b"imod"))
pdta += table(b"igen", "Hh", gens) + table(b"shdr", header, samples)
info = base[base.index(b"INFO") : base.index(b"sdta") - 8]
info = info.replace(b"SONiVOX EAS GM Wavetable", b"OpenTab Practice".ljust(24))
# Keep smpl size even for streaming readers that skip RIFF padding.
pcm.extend(bytes(len(pcm) % 2))
data = (
    chunk(b"LIST", info)
    + chunk(b"LIST", b"sdta" + chunk(b"smpl", pcm))
    + chunk(b"LIST", pdta)
)
(ROOT / "audio/practice.sf3").write_bytes(chunk(b"RIFF", b"sfbk" + data))
