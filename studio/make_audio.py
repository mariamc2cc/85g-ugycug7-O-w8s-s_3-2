"""Build the production audio: voice + synthesized music bed + whip whooshes on cuts.
Output: result/master.wav (48k stereo, -14 LUFS, TP -1.8), length = video END (13.25s)."""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path

SR = 48000
root = Path('/home/user/production_short')
DUR = 13.2667  # 398 frames @30fps
N = int(DUR * SR)

voice, sr = sf.read(root/'vo/voice.wav')
assert sr == SR
v = np.zeros(N); v[:len(voice)] = voice[:N]
vrms = np.sqrt(np.mean(v**2)) + 1e-9

t = np.arange(N) / SR
# ---------- music bed: Am - F - C - G pads + soft pluck arpeggio (original, synthesized) ----------
chords = [  # (bass, [pad notes], [arp notes x2])
    (55.0,  [110.0, 164.81, 220.0, 261.63], [220.0, 261.63, 329.63, 440.0]),   # Am
    (43.65, [174.61, 220.0, 261.63, 349.23], [174.61, 220.0, 349.23, 440.0]),   # F
    (65.41, [130.81, 196.0, 261.63, 329.63], [261.63, 329.63, 392.0, 523.25]),  # C
    (49.0,  [196.0, 246.94, 293.66, 392.0],  [196.0, 246.94, 392.0, 493.88]),   # G
]
seg = DUR / 4
musicL = np.zeros(N); musicR = np.zeros(N)
arp_steps = [0, 2, 1, 3, 2, 1, 3, 2]
for ci, (bass, pad, arp) in enumerate(chords):
    s0, s1 = int(ci * seg * SR), int(min(N, (ci + 1) * seg * SR))
    tt = np.arange(s1 - s0) / SR
    env = np.minimum(1, tt / 0.9) * np.minimum(1, np.maximum(0, (seg - tt)) / 0.9)  # slow atk/rel
    pl = np.sin(2 * np.pi * bass * tt) * 0.5 * env
    pr = np.sin(2 * np.pi * bass * tt) * 0.5 * env
    for j, f in enumerate(pad):
        g = 0.16 * env * np.sin(2 * np.pi * f * tt)
        (pl.__iadd__(g * (1.0 if j % 2 == 0 else 0.55))), (pr.__iadd__(g * (0.55 if j % 2 == 0 else 1.0)))
    musicL[s0:s1] += pl; musicR[s0:s1] += pr
    # plucks
    step = seg / 8
    for k, ai in enumerate(arp_steps):
        f = arp[ai]; p0 = s0 + int(k * step * SR); plen = int(0.5 * SR)
        if p0 + plen > N: plen = N - p0
        pt = np.arange(plen) / SR
        sig = (np.sin(2 * np.pi * f * pt) + 0.3 * np.sin(4 * np.pi * f * pt)) * np.exp(-pt * 6) * 0.22
        musicL[p0:p0+plen] += sig * 0.9; musicR[p0:p0+plen] += sig * 1.0
# gentle fade in/out of whole bed
fi = int(0.8 * SR)
musicL[:fi] *= np.linspace(0, 1, fi); musicR[:fi] *= np.linspace(0, 1, fi)
musicL[-fi:] *= np.linspace(1, 0, fi); musicR[-fi:] *= np.linspace(1, 0, fi)
mrms = np.sqrt(np.mean(musicL**2) + np.mean(musicR**2)) / np.sqrt(2) + 1e-9
mgain = vrms * 10 ** (-15 / 20) / mrms   # music ~15 dB under voice RMS
musicL *= mgain; musicR *= mgain

# ---------- whip whooshes at cut points ----------
cuts = [3.18, 5.70, 8.00, 10.84, 11.68]
sfx = np.zeros(N)
rng = np.random.default_rng(7)
for c in cuts:
    L = int(0.30 * SR); p0 = int(c * SR)
    noise = rng.standard_normal(L)
    # sweeping smoothing (bright -> dark)
    out = np.empty(L); acc = 0.0
    for i in range(L):
        win = 8 + int(140 * (i / L) ** 2)
        acc = acc * 0.0 + noise[i]  # placeholder replaced below
        out[i] = noise[max(0, i - win):i + 1].mean()
    env = np.sin(np.pi * np.arange(L) / L) ** 1.5
    seg_audio = out * env
    seg_audio /= (np.max(np.abs(seg_audio)) + 1e-9)
    sfx[p0:p0+L] += seg_audio * 0.30 * np.max(np.abs(v))

mix = np.column_stack([v + musicL + sfx * 0.8, v + musicR + sfx * 0.8])
mix = np.clip(mix, -0.99, 0.99)
(root/'result').mkdir(exist_ok=True)
sf.write(root/'result/premaster.wav', mix, SR, subtype='PCM_24')

# ---------- loudnorm two-pass: -14 LUFS / -1.8 dBTP ----------
def run(cmd): return subprocess.run(cmd, capture_output=True, text=True).stderr
o = run(['ffmpeg','-hide_banner','-i',str(root/'result/premaster.wav'),'-af',
         'loudnorm=I=-14:TP=-1.8:LRA=11:print_format=json','-f','null','-'])
J = json.loads(o[o.rindex('{'):o.rindex('}')+1])
run(['ffmpeg','-v','error','-y','-i',str(root/'result/premaster.wav'),'-af',
     f"loudnorm=I=-14:TP=-1.8:LRA=11:measured_I={J['input_i']}:measured_TP={J['input_tp']}:measured_LRA={J['input_lra']}:measured_thresh={J['input_thresh']}:offset={J['target_offset']}:linear=true,aresample=48000",
     '-c:a','pcm_s24le',str(root/'result/master.wav')])
o = run(['ffmpeg','-hide_banner','-i',str(root/'result/master.wav'),'-af','ebur128','-f','null','-'])
import re
mm = re.findall(r'I:\s*(-?\d+\.\d+) LUFS', o)
print('master integrated:', mm[-1] if mm else '?', 'LUFS | premaster peak', round(float(np.max(np.abs(mix))),3))
print('saved', root/'result/master.wav')
