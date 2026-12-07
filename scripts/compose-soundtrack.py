"""Render an original, quiet piano/strings score and cricket Foley.

No downloaded recordings or runtime synthesizer are needed for the score.
Run from the repository root; ffmpeg encodes the final browser audio assets.
"""
from pathlib import Path
import subprocess
import wave
import numpy as np

RATE = 44100
DEST = Path(__file__).resolve().parents[1] / 'assets' / 'audio'
DEST.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7351)
beat = 60 / 76
duration = 64 * beat
mix = np.zeros((round(duration * RATE), 2), dtype=np.float64)


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def add(sound, when, gain, pan=0):
    # Wrap tails across the loop boundary instead of fading the whole score out.
    start = round(when * RATE)
    indices = (np.arange(len(sound)) + start) % len(mix)
    mix[indices, 0] += sound * gain * np.sqrt((1 - pan) / 2)
    mix[indices, 1] += sound * gain * np.sqrt((1 + pan) / 2)


def piano(midi, length=3.8):
    t = np.arange(round(length * RATE)) / RATE
    sound = np.zeros_like(t)
    # Slightly inharmonic strings, a soft felt attack and faster upper decay.
    for partial, level in enumerate([1, .28, .115, .055, .023, .012], 1):
        f = hz(midi) * partial * np.sqrt(1 + .000045 * partial * partial)
        decay = np.exp(-t * (.78 + partial * .32 + max(0, midi - 60) * .015))
        sound += level * decay * (np.sin(2*np.pi*f*t) + .14*np.sin(2*np.pi*f*1.0008*t))
    sound *= (1 - np.exp(-t * 170)) * np.minimum(1, (length - t) / .16)
    return sound


def strings(midi, length):
    t = np.arange(round(length * RATE)) / RATE
    envelope = np.minimum(t / .9, 1) * np.minimum((length - t) / 1.25, 1)
    vibrato = .0025 * np.sin(2*np.pi*4.7*t)
    sound = sum(level*np.sin(2*np.pi*hz(midi)*ratio*t + vibrato)
                for ratio, level in [(1, .65), (1.0018, .2), (.9985, .2), (2, .09), (3, .025)])
    return sound * envelope


# Am(add9), Fmaj7, C, G, Dm7, Am, F, G; second phrase resolves home.
chords = [[45, 52, 57, 60, 64], [41, 48, 53, 57, 64], [48, 55, 60, 64, 67],
          [43, 50, 55, 59, 62], [38, 45, 53, 57, 60], [45, 52, 57, 60, 64],
          [41, 48, 53, 57, 60], [43, 50, 55, 59, 62]]
melodies = [[(0, 64, 1.5), (2, 67, 1), (3, 69, .7)],
            [(0, 67, 1.5), (2, 64, 1.6)], [(0, 64, 1), (1.5, 62, .7), (3, 60, .8)],
            [(0, 62, 2.5)], [(0, 65, 1.5), (2, 64, .7), (3, 62, .8)],
            [(0, 60, 1.4), (2, 64, 1.5)], [(0, 62, .8), (1.5, 60, 1.5)],
            [(0, 59, 1.6), (2, 62, 1.3)]]
for bar in range(16):
    chord = chords[bar % 8]
    if bar == 15:
        chord = chords[0]
    base = bar * 4 * beat
    add(piano(chord[0], 4.5), base, .16, -.16)
    for offset, idx in [(0.5, 1), (1.5, 2), (2.5, 3), (3.5, 2)]:
        add(piano(chord[idx], 3.4), base + offset * beat, .09, -.3 + idx*.1)
    for note in chord[2:4]:
        add(strings(note, 4*beat+1.3), base, .038, .25 if note % 2 else -.25)
    melody = melodies[bar % 8] if bar != 15 else [(0, 60, 3)]
    for offset, note, hold in melody:
        add(piano(note, max(3.2, hold*beat+1.6)), base + offset*beat, .2, .18)

# A short stereo room, deliberately dry enough to leave bat contact audible.
dry = mix.copy()
for delay, gain in [(.071, .08), (.113, .055), (.173, .035), (.239, .02)]:
    mix += np.roll(dry[:, ::-1], round(delay*RATE), axis=0) * gain
mix *= .72 / np.max(np.abs(mix))


def save(name, data, compressed=False):
    data = np.asarray(data)
    path = DEST / (name + '.wav')
    with wave.open(str(path), 'wb') as out:
        out.setnchannels(1 if data.ndim == 1 else data.shape[1])
        out.setsampwidth(2)
        out.setframerate(RATE)
        out.writeframes((np.clip(data, -1, 1)*32767).astype('<i2').tobytes())
    if compressed:
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(path),
                        '-c:a', 'aac', '-b:a', '160k', str(DEST/(name+'.m4a'))], check=True)
        path.unlink()


save('last-over-instrumental', mix, compressed=True)


def wood(length, fundamental, brightness, knock):
    t = np.arange(round(length*RATE))/RATE
    attack = 1-np.exp(-t*2500)
    body = sum(level*np.sin(2*np.pi*fundamental*ratio*t)*np.exp(-t*decay)
               for ratio, level, decay in [(1, .4, 24), (2.23, .22, 47), (4.31, .13, 78)])
    noise = rng.normal(0, 1, len(t))
    softened = np.convolve(noise, np.ones(brightness)/brightness, mode='same')
    return np.tanh((body + softened*np.exp(-t*knock)*.65)*attack)*.8


save('bat-contact', wood(.24, 208, 5, 180))
save('ball-bounce', wood(.16, 132, 12, 120)*.65)
save('wicket', wood(.42, 335, 4, 85)*.7)
print(f'Created {duration:.2f}s original instrumental and three cricket Foley assets in {DEST}')
