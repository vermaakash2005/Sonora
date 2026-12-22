import { SynthPresetId } from '../types/music';

interface SynthPreset {
  bpm: number;
  durationSec: number;
  chords: number[][];
  bass: number[];
  arpPattern: number[];
  timbre: 'rhodes' | 'pad' | 'pluck' | 'analog';
  hasBeat: boolean;
  delayMix: number;
  brightness: number;
}

const PRESETS: Record<SynthPresetId, SynthPreset> = {
  'nocturne-echo': {
    bpm: 84,
    durationSec: 54,
    chords: [
      [57, 60, 64, 67, 71], // Am9
      [53, 57, 60, 64, 69], // Fmaj9
      [48, 55, 60, 64, 67], // Cmaj7
      [55, 59, 62, 67, 71], // G6
    ],
    bass: [33, 29, 36, 31],
    arpPattern: [0, 2, 4, 3, 1, 4, 2, 3],
    timbre: 'rhodes',
    hasBeat: true,
    delayMix: 0.34,
    brightness: 0.55,
  },
  'tidal-drift': {
    bpm: 72,
    durationSec: 60,
    chords: [
      [52, 55, 59, 62, 66], // Em9
      [50, 54, 57, 61, 64], // Dmaj9
      [48, 52, 55, 59, 62], // Cmaj9
      [47, 50, 54, 59, 62], // Bm7
    ],
    bass: [28, 26, 24, 23],
    arpPattern: [0, 1, 3, 4, 2, 4, 3, 1],
    timbre: 'pad',
    hasBeat: false,
    delayMix: 0.42,
    brightness: 0.42,
  },
  'velvet-static': {
    bpm: 92,
    durationSec: 50,
    chords: [
      [55, 58, 62, 65, 69], // Gm9
      [51, 55, 58, 62, 67], // Ebmaj9
      [53, 57, 60, 65, 69], // F6/9
      [50, 53, 57, 60, 64], // Dm9
    ],
    bass: [31, 27, 29, 26],
    arpPattern: [0, 3, 2, 4, 1, 2, 3, 4],
    timbre: 'analog',
    hasBeat: true,
    delayMix: 0.28,
    brightness: 0.65,
  },
  'solar-bloom': {
    bpm: 88,
    durationSec: 52,
    chords: [
      [53, 57, 60, 64, 67], // Fmaj9
      [55, 59, 62, 66, 69], // G6/9
      [57, 60, 64, 67, 71], // Am9
      [52, 55, 59, 62, 67], // Em7
    ],
    bass: [29, 31, 33, 28],
    arpPattern: [0, 2, 3, 4, 2, 3, 1, 4],
    timbre: 'pluck',
    hasBeat: true,
    delayMix: 0.36,
    brightness: 0.7,
  },
  'obsidian-pulse': {
    bpm: 104,
    durationSec: 48,
    chords: [
      [49, 52, 56, 59, 63], // C#m9
      [45, 49, 52, 56, 61], // Amaj9
      [47, 51, 54, 59, 63], // B6
      [44, 47, 51, 54, 59], // G#m7
    ],
    bass: [25, 21, 23, 20],
    arpPattern: [0, 4, 2, 3, 0, 2, 4, 1],
    timbre: 'analog',
    hasBeat: true,
    delayMix: 0.3,
    brightness: 0.72,
  },
  'horizon-overture': {
    bpm: 80,
    durationSec: 62,
    chords: [
      [50, 54, 57, 61, 64], // Dmaj9
      [57, 61, 64, 68, 71], // Amaj9
      [54, 57, 61, 64, 69], // F#m11
      [52, 56, 59, 64, 68], // Emaj9
    ],
    bass: [26, 33, 30, 28],
    arpPattern: [0, 2, 4, 2, 3, 4, 1, 3],
    timbre: 'pad',
    hasBeat: true,
    delayMix: 0.4,
    brightness: 0.58,
  },
  'amber-glass': {
    bpm: 76,
    durationSec: 56,
    chords: [
      [58, 62, 65, 69, 72], // Bbmaj9
      [55, 58, 62, 65, 69], // Gm9
      [53, 57, 60, 64, 67], // Fmaj9
      [52, 55, 58, 62, 67], // Em7b5/C
    ],
    bass: [34, 31, 29, 24],
    arpPattern: [0, 1, 2, 4, 3, 2, 1, 3],
    timbre: 'rhodes',
    hasBeat: false,
    delayMix: 0.38,
    brightness: 0.5,
  },
  'arctic-lumen': {
    bpm: 96,
    durationSec: 50,
    chords: [
      [56, 60, 63, 67, 70], // Abmaj9
      [51, 55, 58, 62, 65], // Ebmaj9
      [53, 56, 60, 63, 67], // Fm9
      [58, 62, 65, 68, 72], // Bb9sus4
    ],
    bass: [32, 27, 29, 34],
    arpPattern: [0, 3, 4, 2, 1, 3, 4, 2],
    timbre: 'pluck',
    hasBeat: true,
    delayMix: 0.35,
    brightness: 0.62,
  },
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const blobUrlCache = new Map<SynthPresetId, string>();

function encodeWavStereo(left: Float32Array, right: Float32Array, sampleRate: number): Blob {
  const numSamples = left.length;
  const numChannels = 2;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numSamples * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    view.setInt16(offset, l < 0 ? l * 0x8000 : l * 0x7fff, true);
    view.setInt16(offset + 2, r < 0 ? r * 0x8000 : r * 0x7fff, true);
    offset += 4;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export function getOrCreateSynthAudioUrl(presetId: SynthPresetId): string {
  const cached = blobUrlCache.get(presetId);
  if (cached) {
    return cached;
  }

  const preset = PRESETS[presetId] ?? PRESETS['nocturne-echo'];
  const sampleRate = 22050;
  const totalSamples = Math.floor(preset.durationSec * sampleRate);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const beatSec = 60 / preset.bpm;
  const barSec = beatSec * 4;
  const eighthSec = beatSec / 2;

  // Deterministic pseudo-random generator for soft brushed hi-hats/snare
  let seed = 1337;
  const nextNoise = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  // Render bar by bar for musical harmonic progression
  const numBars = Math.ceil(preset.durationSec / barSec);

  for (let bar = 0; bar < numBars; bar++) {
    const chord = preset.chords[bar % preset.chords.length];
    const bassMidi = preset.bass[bar % preset.bass.length];
    const barStartSec = bar * barSec;
    const barStartIdx = Math.floor(barStartSec * sampleRate);
    const barEndIdx = Math.min(totalSamples, Math.floor((barStartSec + barSec + 0.6) * sampleRate));

    const bassFreq = midiToFreq(bassMidi);
    const chordFreqs = chord.map(midiToFreq);

    // 1. Warm Bass + Chord Bed
    for (let i = barStartIdx; i < barEndIdx; i++) {
      const localT = i / sampleRate - barStartSec;
      if (localT < 0) continue;

      // Smooth chord envelope
      const attack = preset.timbre === 'pad' ? 0.55 : 0.04;
      const envAttack = Math.min(1, localT / attack);
      const decayRate = preset.timbre === 'pad' ? 0.28 : 0.62;
      const envRelease = localT > barSec - 0.15 ? Math.max(0, 1 - (localT - (barSec - 0.15)) / 0.6) : 1;
      const chordEnv = envAttack * Math.exp(-localT * decayRate) * envRelease;

      // Bass envelope (two pulses per bar for gentle groove)
      const bassPhaseT = localT % (beatSec * 2);
      const bassEnv = Math.min(1, bassPhaseT / 0.02) * Math.exp(-bassPhaseT * 1.4) * envRelease;
      const bassSig =
        (Math.sin(2 * Math.PI * bassFreq * localT) * 0.8 +
          Math.sin(2 * Math.PI * bassFreq * 2 * localT) * 0.2) *
        bassEnv *
        0.24;

      let chordL = 0;
      let chordR = 0;
      for (let v = 0; v < chordFreqs.length; v++) {
        const f = chordFreqs[v];
        const detune = (v % 2 === 0 ? 1 : -1) * 0.0022;
        const w1 = Math.sin(2 * Math.PI * f * (1 + detune) * localT);
        const w2 = Math.sin(2 * Math.PI * f * (1 - detune) * localT);
        // Subtle 2nd/3rd harmonic warmth
        const h2 =
          Math.sin(2 * Math.PI * f * 2 * localT) *
          0.18 *
          preset.brightness *
          Math.exp(-localT * 1.8);
        // Rhodes tine bell transient at start
        const tine =
          preset.timbre === 'rhodes'
            ? Math.sin(2 * Math.PI * f * 4 * localT) * 0.12 * Math.exp(-localT * 14)
            : 0;

        const pan = 0.25 + (v / Math.max(1, chordFreqs.length - 1)) * 0.5;
        const voice = (w1 * 0.55 + w2 * 0.45 + h2 + tine) * chordEnv * 0.11;
        chordL += voice * (1 - pan * 0.5);
        chordR += voice * (0.5 + pan * 0.5);
      }

      left[i] += bassSig + chordL;
      right[i] += bassSig + chordR;
    }

    // 2. Melodic Arpeggio / Pluck Motifs (8 eighth-notes per bar)
    for (let step = 0; step < 8; step++) {
      // Leave gentle breathing space on beat 7 occasionally
      if (bar % 2 === 1 && step === 6) continue;

      const noteDegree = preset.arpPattern[step % preset.arpPattern.length];
      const noteMidi = chord[noteDegree % chord.length] + 12;
      const noteFreq = midiToFreq(noteMidi);
      const noteStartSec = barStartSec + step * eighthSec;
      const noteStartIdx = Math.floor(noteStartSec * sampleRate);
      const noteDurSamples = Math.floor(0.95 * sampleRate);
      const noteEndIdx = Math.min(totalSamples, noteStartIdx + noteDurSamples);
      const pan = step % 2 === 0 ? 0.35 : 0.65;

      for (let i = noteStartIdx; i < noteEndIdx; i++) {
        const dt = (i - noteStartIdx) / sampleRate;
        const env = Math.min(1, dt / 0.012) * Math.exp(-dt * (preset.timbre === 'pluck' ? 4.8 : 3.4));
        const sig =
          (Math.sin(2 * Math.PI * noteFreq * dt) * 0.78 +
            Math.sin(2 * Math.PI * noteFreq * 2 * dt) * 0.22 * Math.exp(-dt * 8)) *
          env *
          0.11;
        left[i] += sig * (1 - pan * 0.45);
        right[i] += sig * (0.55 + pan * 0.45);
      }
    }

    // 3. Soft Lo-Fi Rhythm Section
    if (preset.hasBeat) {
      for (let step = 0; step < 8; step++) {
        const stepStartIdx = Math.floor((barStartSec + step * eighthSec) * sampleRate);

        // Kick on 1 & 3 (steps 0 and 4, plus syncopation on 5 in even bars)
        if (step === 0 || step === 4 || (bar % 2 === 1 && step === 5)) {
          const kickLen = Math.min(totalSamples - stepStartIdx, Math.floor(0.24 * sampleRate));
          let phase = 0;
          for (let k = 0; k < kickLen; k++) {
            const dt = k / sampleRate;
            const freq = 46 + 95 * Math.exp(-dt * 28);
            phase += (2 * Math.PI * freq) / sampleRate;
            const env = Math.min(1, dt / 0.004) * Math.exp(-dt * 12);
            const kick = Math.sin(phase) * env * 0.24;
            left[stepStartIdx + k] += kick;
            right[stepStartIdx + k] += kick;
          }
        }

        // Soft brushed snare on beats 2 & 4 (steps 2 and 6)
        if (step === 2 || step === 6) {
          const snareLen = Math.min(totalSamples - stepStartIdx, Math.floor(0.14 * sampleRate));
          let lp = 0;
          for (let s = 0; s < snareLen; s++) {
            const dt = s / sampleRate;
            const env = Math.exp(-dt * 24);
            const noise = nextNoise();
            lp = lp * 0.65 + noise * 0.35;
            const snare = lp * env * 0.075;
            left[stepStartIdx + s] += snare;
            right[stepStartIdx + s] += snare;
          }
        }

        // Delicate closed hi-hat shimmer on off-beats
        if (step % 2 === 1) {
          const hatLen = Math.min(totalSamples - stepStartIdx, Math.floor(0.055 * sampleRate));
          let prev = 0;
          for (let h = 0; h < hatLen; h++) {
            const dt = h / sampleRate;
            const n = nextNoise();
            const hp = n - prev * 0.85;
            prev = n;
            const hat = hp * Math.exp(-dt * 52) * 0.032;
            left[stepStartIdx + h] += hat * 0.9;
            right[stepStartIdx + h] += hat * 1.1;
          }
        }
      }
    }
  }

  // 4. Stereo Ping-Pong Ambient Echo + Warm Saturation + Fade In/Out
  const delayL = Math.floor(0.31 * sampleRate);
  const delayR = Math.floor(0.46 * sampleRate);
  const mix = preset.delayMix;

  for (let i = 0; i < totalSamples; i++) {
    if (i >= delayL) {
      left[i] += right[i - delayL] * mix * 0.48;
    }
    if (i >= delayR) {
      right[i] += left[i - delayR] * mix * 0.45;
    }
  }

  // Master Fade-in (1.2s), Fade-out (2.5s), and Peak Normalization
  const fadeInSamples = Math.floor(1.2 * sampleRate);
  const fadeOutSamples = Math.floor(2.5 * sampleRate);
  let peak = 0.001;

  for (let i = 0; i < totalSamples; i++) {
    let gain = 1;
    if (i < fadeInSamples) {
      gain = i / fadeInSamples;
    } else if (i > totalSamples - fadeOutSamples) {
      gain = Math.max(0, (totalSamples - i) / fadeOutSamples);
    }
    left[i] = Math.tanh(left[i] * gain * 1.15);
    right[i] = Math.tanh(right[i] * gain * 1.15);
    const absL = Math.abs(left[i]);
    const absR = Math.abs(right[i]);
    if (absL > peak) peak = absL;
    if (absR > peak) peak = absR;
  }

  const norm = 0.78 / peak;
  for (let i = 0; i < totalSamples; i++) {
    left[i] *= norm;
    right[i] *= norm;
  }

  const wavBlob = encodeWavStereo(left, right, sampleRate);
  const url = URL.createObjectURL(wavBlob);
  blobUrlCache.set(presetId, url);
  return url;
}
