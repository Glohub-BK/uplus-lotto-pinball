// Synthesized Retro Arcade / 3D Pinball SFX + Multi-Channel JRPG Race BGM Engine
(function (global) {
  // MIDI note number -> Hz helper (A4 = 69 = 440Hz)
  function m2f(midi) {
    return midi ? 440 * Math.pow(2, (midi - 69) / 12) : 0;
  }

  // Note name parser e.g. 'E5', 'F#4', 'Bb3' -> MIDI number
  const NOTE_OFFSETS = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  function N(name) {
    if (!name || name === '-') return 0;
    if (typeof name === 'number') return name;
    const m = /^([A-G](?:#|b)?)(-?\d)$/.exec(name);
    if (!m) return 0;
    return (Number(m[2]) + 1) * 12 + NOTE_OFFSETS[m[1]];
  }

  // Build 16-bar (256 sixteenth-note steps) JRPG arrangements
  // Each melody event: [startStep, durationSteps, noteName]
  // Each chord bar: [barIndex(0..15), [noteNames], bassRootName]
  function buildTracks() {
    // -------------------------------------------------------------------------
    // TRACK 1: 'ys_sunshine' — Falcom Ys VIII "Sunshine Coastline" inspired
    // 166 BPM, Key: E Minor / G Major, soaring synth-violin/rock guitar sprint
    // -------------------------------------------------------------------------
    const ysChords = [
      // Section A (Bars 0..7): Em - C - D - G/B7 | Em - C - Am7 - B7
      { root: 'E2', arp: ['E4', 'G4', 'B4', 'E5'], pad: ['E4', 'G4', 'B4'] },
      { root: 'C2', arp: ['C4', 'E4', 'G4', 'C5'], pad: ['C4', 'E4', 'G4'] },
      { root: 'D2', arp: ['D4', 'F#4', 'A4', 'D5'], pad: ['D4', 'F#4', 'A4'] },
      { root: 'G2', arp: ['G4', 'B4', 'D5', 'F#5'], pad: ['G4', 'B4', 'D5'] },
      { root: 'E2', arp: ['E4', 'G4', 'B4', 'E5'], pad: ['E4', 'G4', 'B4'] },
      { root: 'C2', arp: ['C4', 'E4', 'G4', 'B4'], pad: ['C4', 'E4', 'G4'] },
      { root: 'A1', arp: ['A3', 'C4', 'E4', 'A4'], pad: ['A3', 'E4', 'G4'] },
      { root: 'B1', arp: ['B3', 'D#4', 'F#4', 'B4'], pad: ['B3', 'D#4', 'F#4'] },
      // Section B (Bars 8..15): Anthem Chorus C - D - Bm7 - Em | C - D - B7 - Em
      { root: 'C2', arp: ['C4', 'E4', 'G4', 'C5'], pad: ['C4', 'G4', 'C5'] },
      { root: 'D2', arp: ['D4', 'F#4', 'A4', 'D5'], pad: ['D4', 'A4', 'D5'] },
      { root: 'B1', arp: ['B3', 'D4', 'F#4', 'B4'], pad: ['B3', 'F#4', 'A4'] },
      { root: 'E2', arp: ['E4', 'G4', 'B4', 'E5'], pad: ['E4', 'G4', 'B4'] },
      { root: 'C2', arp: ['C4', 'E4', 'G4', 'C5'], pad: ['C4', 'E4', 'G4'] },
      { root: 'D2', arp: ['D4', 'F#4', 'A4', 'D5'], pad: ['D4', 'F#4', 'A4'] },
      { root: 'B1', arp: ['B3', 'E4', 'F#4', 'B4'], pad: ['B3', 'D#4', 'F#4'] },
      { root: 'E2', arp: ['E4', 'G4', 'B4', 'E5'], pad: ['E4', 'B4', 'E5'] },
    ];
    const ysMelody = [
      // Bar 0 (Em): Heroic rising riff
      [0, 3, 'B4'], [3, 3, 'E5'], [6, 2, 'F#5'], [8, 4, 'G5'], [12, 2, 'F#5'], [14, 2, 'E5'],
      // Bar 1 (C)
      [16, 6, 'G5'], [22, 2, 'E5'], [24, 4, 'C5'], [28, 2, 'D5'], [30, 2, 'E5'],
      // Bar 2 (D)
      [32, 6, 'F#5'], [38, 2, 'G5'], [40, 4, 'A5'], [44, 4, 'F#5'],
      // Bar 3 (G -> B7 turnaround)
      [48, 6, 'B5'], [54, 2, 'A5'], [56, 4, 'G5'], [60, 4, 'F#5'],
      // Bar 4 (Em)
      [64, 3, 'B4'], [67, 3, 'E5'], [70, 2, 'F#5'], [72, 4, 'G5'], [76, 2, 'A5'], [78, 2, 'B5'],
      // Bar 5 (C)
      [80, 6, 'C6'], [86, 2, 'B5'], [88, 4, 'G5'], [92, 4, 'E5'],
      // Bar 6 (Am7)
      [96, 4, 'A5'], [100, 2, 'G5'], [102, 2, 'F#5'], [104, 4, 'G5'], [108, 4, 'E5'],
      // Bar 7 (B7 dramatic climb)
      [112, 6, 'F#5'], [118, 2, 'G5'], [120, 4, 'A5'], [124, 4, 'B5'],
      // Bar 8 (Chorus C): Soaring coastal anthem
      [128, 6, 'C6'], [134, 2, 'B5'], [136, 4, 'G5'], [140, 4, 'E5'],
      // Bar 9 (D)
      [144, 6, 'D6'], [150, 2, 'C6'], [152, 4, 'A5'], [156, 4, 'F#5'],
      // Bar 10 (Bm7)
      [160, 6, 'B5'], [166, 2, 'A5'], [168, 4, 'F#5'], [172, 4, 'D5'],
      // Bar 11 (Em)
      [176, 4, 'E5'], [180, 2, 'F#5'], [182, 2, 'G5'], [184, 4, 'B5'], [188, 4, 'G5'],
      // Bar 12 (C)
      [192, 6, 'A5'], [198, 2, 'G5'], [200, 4, 'E5'], [204, 4, 'G5'],
      // Bar 13 (D)
      [208, 6, 'A5'], [214, 2, 'B5'], [216, 4, 'C6'], [220, 4, 'A5'],
      // Bar 14 (B7)
      [224, 4, 'B5'], [228, 4, 'F#5'], [232, 4, 'G5'], [236, 4, 'F#5'],
      // Bar 15 (Em resolution)
      [240, 10, 'E5'], [250, 2, 'F#5'], [252, 2, 'G5'], [254, 2, 'A5'],
    ];

    // -------------------------------------------------------------------------
    // TRACK 2: 'ff_chase' — FF7 Crazy Motorcycle / Chrono Trigger Boss Battle
    // 158 BPM, Key: D Minor, punchy heroic brass & driving 16th chase bass
    // -------------------------------------------------------------------------
    const ffChords = [
      // Bars 0..1: Iconic JRPG Battle Encounter Ostinato
      { root: 'D2', arp: ['D4', 'F4', 'A4', 'D5'], pad: ['D4', 'F4', 'A4'] },
      { root: 'D2', arp: ['D4', 'G4', 'Bb4', 'D5'], pad: ['D4', 'G4', 'Bb4'] },
      // Bars 2..7: High-speed Boss Chase Dm - Bb - Gm7 - A7 - Dm - C
      { root: 'D2', arp: ['D4', 'F4', 'A4', 'D5'], pad: ['D4', 'F4', 'A4'] },
      { root: 'Bb1', arp: ['Bb3', 'D4', 'F4', 'Bb4'], pad: ['Bb3', 'D4', 'F4'] },
      { root: 'G1', arp: ['G3', 'Bb3', 'D4', 'G4'], pad: ['G3', 'D4', 'F4'] },
      { root: 'A1', arp: ['A3', 'C#4', 'E4', 'A4'], pad: ['A3', 'C#4', 'G4'] },
      { root: 'D2', arp: ['D4', 'F4', 'A4', 'D5'], pad: ['D4', 'F4', 'A4'] },
      { root: 'C2', arp: ['C4', 'E4', 'G4', 'C5'], pad: ['C4', 'E4', 'G4'] },
      // Bars 8..15: Heroic Avengers Showdown Chorus Bb - C - Am7 - Dm | Gm7 - A7 - Bb/C - Dm
      { root: 'Bb1', arp: ['Bb3', 'D4', 'F4', 'Bb4'], pad: ['Bb3', 'F4', 'Bb4'] },
      { root: 'C2', arp: ['C4', 'E4', 'G4', 'C5'], pad: ['C4', 'G4', 'C5'] },
      { root: 'A1', arp: ['A3', 'C4', 'E4', 'A4'], pad: ['A3', 'E4', 'A4'] },
      { root: 'D2', arp: ['D4', 'F4', 'A4', 'D5'], pad: ['D4', 'A4', 'D5'] },
      { root: 'G1', arp: ['G3', 'Bb3', 'D4', 'G4'], pad: ['G3', 'Bb3', 'D4'] },
      { root: 'A1', arp: ['A3', 'C#4', 'E4', 'A4'], pad: ['A3', 'C#4', 'E4'] },
      { root: 'Bb1', arp: ['Bb3', 'D4', 'F4', 'A4'], pad: ['C4', 'E4', 'G4'] },
      { root: 'D2', arp: ['D4', 'F4', 'A4', 'D5'], pad: ['D4', 'F4', 'A4'] },
    ];
    const ffMelody = [
      // Bars 0..1: Urgent syncopated battle brass fanfare!
      [0, 3, 'D5'], [3, 3, 'D5'], [6, 2, 'C5'], [8, 4, 'D5'], [12, 4, 'F5'],
      [16, 3, 'G5'], [19, 3, 'F5'], [22, 2, 'E5'], [24, 6, 'A5'], [30, 2, 'E5'],
      // Bar 2 (Dm): Main chase theme
      [32, 4, 'D5'], [36, 2, 'E5'], [38, 2, 'F5'], [40, 4, 'A5'], [44, 4, 'G5'],
      // Bar 3 (Bb)
      [48, 6, 'F5'], [54, 2, 'E5'], [56, 4, 'D5'], [60, 4, 'F5'],
      // Bar 4 (Gm7)
      [64, 4, 'G5'], [68, 2, 'A5'], [70, 2, 'Bb5'], [72, 4, 'A5'], [76, 4, 'G5'],
      // Bar 5 (A7)
      [80, 6, 'A5'], [86, 2, 'G5'], [88, 4, 'E5'], [92, 4, 'C#5'],
      // Bar 6 (Dm)
      [96, 4, 'D5'], [100, 2, 'F5'], [102, 2, 'G5'], [104, 4, 'A5'], [108, 4, 'D6'],
      // Bar 7 (C)
      [112, 6, 'C6'], [118, 2, 'Bb5'], [120, 4, 'A5'], [124, 4, 'G5'],
      // Bar 8 (Bb): Avengers Heroic Bridge
      [128, 6, 'Bb5'], [134, 2, 'A5'], [136, 4, 'F5'], [140, 4, 'D5'],
      // Bar 9 (C)
      [144, 6, 'C6'], [150, 2, 'Bb5'], [152, 4, 'G5'], [156, 4, 'E5'],
      // Bar 10 (Am7)
      [160, 6, 'A5'], [166, 2, 'G5'], [168, 4, 'E5'], [172, 4, 'C5'],
      // Bar 11 (Dm)
      [176, 4, 'D5'], [180, 2, 'E5'], [182, 2, 'F5'], [184, 8, 'A5'],
      // Bar 12 (Gm7)
      [192, 4, 'Bb5'], [196, 4, 'A5'], [200, 4, 'G5'], [204, 4, 'F5'],
      // Bar 13 (A7)
      [208, 6, 'E5'], [214, 2, 'F5'], [216, 4, 'G5'], [220, 4, 'A5'],
      // Bar 14 (Bb -> C climb)
      [224, 4, 'Bb5'], [228, 4, 'A5'], [232, 4, 'C6'], [236, 4, 'E6'],
      // Bar 15 (Dm climax)
      [240, 12, 'D6'], [252, 4, 'A5'],
    ];

    // -------------------------------------------------------------------------
    // TRACK 3: 'tales_run' — TalesWeaver "Third Run" / Korean Online RPG Sprint
    // 152 BPM, Key: A Minor / C Major, sparkling piano-bell arpeggios & strings
    // -------------------------------------------------------------------------
    const talesChords = [
      // Section A (Bars 0..7): Am - F - G - C | Dm7 - E7 - Am - A7
      { root: 'A1', arp: ['A4', 'C5', 'E5', 'A5'], pad: ['A3', 'C4', 'E4'] },
      { root: 'F1', arp: ['F4', 'A4', 'C5', 'F5'], pad: ['F3', 'A3', 'C4'] },
      { root: 'G1', arp: ['G4', 'B4', 'D5', 'G5'], pad: ['G3', 'B3', 'D4'] },
      { root: 'C2', arp: ['C4', 'E4', 'G4', 'C5'], pad: ['C4', 'E4', 'G4'] },
      { root: 'D2', arp: ['D4', 'F4', 'A4', 'D5'], pad: ['D4', 'F4', 'A4'] },
      { root: 'E2', arp: ['E4', 'G#4', 'B4', 'E5'], pad: ['E4', 'G#4', 'B4'] },
      { root: 'A1', arp: ['A4', 'C5', 'E5', 'A5'], pad: ['A3', 'C4', 'E4'] },
      { root: 'G1', arp: ['G4', 'B4', 'D5', 'G5'], pad: ['G3', 'B3', 'E4'] },
      // Section B (Bars 8..15): F - G - Em7 - Am | Dm7 - G - C/E7 - Am
      { root: 'F1', arp: ['F4', 'A4', 'C5', 'F5'], pad: ['F3', 'C4', 'F4'] },
      { root: 'G1', arp: ['G4', 'B4', 'D5', 'G5'], pad: ['G3', 'D4', 'G4'] },
      { root: 'E1', arp: ['E4', 'G4', 'B4', 'E5'], pad: ['E3', 'B3', 'E4'] },
      { root: 'A1', arp: ['A4', 'C5', 'E5', 'A5'], pad: ['A3', 'E4', 'A4'] },
      { root: 'D2', arp: ['D4', 'F4', 'A4', 'D5'], pad: ['D4', 'F4', 'A4'] },
      { root: 'E2', arp: ['E4', 'G#4', 'B4', 'E5'], pad: ['E4', 'G#4', 'B4'] },
      { root: 'F1', arp: ['F4', 'A4', 'C5', 'E5'], pad: ['E4', 'G#4', 'B4'] },
      { root: 'A1', arp: ['A4', 'C5', 'E5', 'A5'], pad: ['A3', 'E4', 'A4'] },
    ];
    const talesMelody = [
      // Bar 0 (Am): Expressive piano-violin sprint
      [0, 2, 'E5'], [2, 2, 'A5'], [4, 4, 'B5'], [8, 4, 'C6'], [12, 4, 'B5'],
      // Bar 1 (F)
      [16, 6, 'A5'], [22, 2, 'G5'], [24, 4, 'F5'], [28, 4, 'A5'],
      // Bar 2 (G)
      [32, 6, 'G5'], [38, 2, 'F5'], [40, 4, 'D5'], [44, 4, 'G5'],
      // Bar 3 (C)
      [48, 8, 'E5'], [56, 4, 'C5'], [60, 4, 'E5'],
      // Bar 4 (Dm7)
      [64, 4, 'F5'], [68, 2, 'G5'], [70, 2, 'A5'], [72, 4, 'F5'], [76, 4, 'D5'],
      // Bar 5 (E7)
      [80, 6, 'E5'], [86, 2, 'G#5'], [88, 4, 'B5'], [92, 4, 'G#5'],
      // Bar 6 (Am)
      [96, 10, 'A5'], [106, 2, 'G5'], [108, 4, 'E5'],
      // Bar 7 (G turnaround)
      [112, 4, 'G5'], [116, 4, 'A5'], [120, 4, 'B5'], [124, 4, 'C6'],
      // Bar 8 (F): Soaring nostalgic chorus
      [128, 6, 'C6'], [134, 2, 'B5'], [136, 4, 'A5'], [140, 4, 'F5'],
      // Bar 9 (G)
      [144, 6, 'B5'], [150, 2, 'A5'], [152, 4, 'G5'], [156, 4, 'D5'],
      // Bar 10 (Em7)
      [160, 6, 'G5'], [166, 2, 'F#5'], [168, 4, 'E5'], [172, 4, 'B5'],
      // Bar 11 (Am)
      [176, 6, 'A5'], [182, 2, 'G5'], [184, 4, 'E5'], [188, 4, 'C5'],
      // Bar 12 (Dm7)
      [192, 4, 'D5'], [196, 4, 'F5'], [200, 4, 'A5'], [204, 4, 'C6'],
      // Bar 13 (E7)
      [208, 6, 'B5'], [214, 2, 'A5'], [216, 4, 'G#5'], [220, 4, 'E5'],
      // Bar 14 (F -> E7)
      [224, 4, 'A5'], [228, 4, 'C6'], [232, 4, 'B5'], [236, 4, 'G#5'],
      // Bar 15 (Am)
      [240, 12, 'A5'], [252, 4, 'E5'],
    ];

    function compileTrack(id, label, bpm, leadStyle, chords, melody) {
      const melodyMap = new Map();
      melody.forEach(([step, dur, note]) => {
        melodyMap.set(step, { dur, freq: m2f(N(note)) });
      });
      const compiledChords = chords.map((c) => ({
        bassFreq: m2f(N(c.root)),
        bassOctaveFreq: m2f(N(c.root) + 12),
        arpFreqs: c.arp.map((n) => m2f(N(n))),
        padFreqs: c.pad.map((n) => m2f(N(n))),
      }));
      return { id, label, bpm, leadStyle, chords: compiledChords, melodyMap, totalSteps: 256 };
    }

    return {
      ys_sunshine: compileTrack('ys_sunshine', '☀️ 이스풍 선샤인 질주 (액션RPG)', 166, 'rockViolin', ysChords, ysMelody),
      ff_chase: compileTrack('ff_chase', '⚔️ 파판·크로노 결전 (왕도JRPG)', 158, 'brassHero', ffChords, ffMelody),
      tales_run: compileTrack('tales_run', '🎹 테일즈풍 피아노 질주 (판타지RPG)', 152, 'pianoStrings', talesChords, talesMelody),
    };
  }

  const RPG_TRACKS = buildTracks();

  class ArcadeAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.lastPegTime = 0;
      this.lastWheelTime = 0;
      this.lastBumperTime = 0;
      this.pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

      // RPG BGM state
      this.bgmBus = null;
      this.noiseBuffer = null;
      this.bgmSelection = 'auto'; // 'auto' | 'ys_sunshine' | 'ff_chase' | 'tales_run' | 'custom_file' | 'off'
      this.defaultModeTrack = 'ys_sunshine';
      this.bgmVolume = 0.68;
      this.bgmTempoScale = 1.0;
      this.bgmDuckScale = 1.0;
      this.bgmPlaying = false;
      this.bgmPreviewing = false;
      this.bgmStep = 0;
      this.bgmNextNoteTime = 0;
      this.bgmTimer = null;
      this.victoryTimers = [];

      // Optional user-loaded MP3/audio element
      this.customAudioEl = null;
      this.customAudioUrl = null;
      this.customAudioName = '';
    }

    unlock() {
      if (!this.enabled) return;
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          this._initBgmBus();
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
      } catch (_) {}
    }

    _initBgmBus() {
      if (!this.ctx || this.bgmBus) return;
      const ctx = this.ctx;

      // Shared white-noise buffer for crisp 16-bit JRPG snare, hi-hat, crash
      const len = Math.floor(ctx.sampleRate * 0.65);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;

      // Master BGM bus with stereo echo shimmer & gentle glue compressor
      const input = ctx.createGain();
      const masterGain = ctx.createGain();
      masterGain.gain.value = this.bgmVolume * 0.55;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 3.5;
      comp.attack.value = 0.005;
      comp.release.value = 0.16;

      // Subtle stereo delay (console RPG soundtrack ambience)
      const delay = ctx.createDelay(0.5);
      delay.delayTime.value = 0.185;
      const fb = ctx.createGain();
      fb.gain.value = 0.24;
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2600;
      const wet = ctx.createGain();
      wet.gain.value = 0.20;

      input.connect(comp);
      input.connect(delay);
      delay.connect(delayFilter);
      delayFilter.connect(fb);
      fb.connect(delay);
      delayFilter.connect(wet);
      wet.connect(comp);

      comp.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.bgmBus = { input, masterGain };
    }

    setDefaultMode(appMode) {
      if (appMode === 'leaders7') this.defaultModeTrack = 'ff_chase';
      else if (appMode === 'custom') this.defaultModeTrack = 'tales_run';
      else this.defaultModeTrack = 'ys_sunshine';
    }

    getResolvedTrackId() {
      if (this.bgmSelection === 'off') return 'off';
      if (this.bgmSelection === 'custom_file' && this.customAudioEl) return 'custom_file';
      if (this.bgmSelection === 'auto') return this.defaultModeTrack;
      return RPG_TRACKS[this.bgmSelection] ? this.bgmSelection : this.defaultModeTrack;
    }

    setBgmSelection(sel) {
      this.bgmSelection = sel;
      if (sel === 'off') {
        this.stopBgm();
        return;
      }
      if (this.bgmPlaying) {
        const wasPreview = this.bgmPreviewing;
        this.stopBgm();
        this.startRaceBgm({ preview: wasPreview });
      }
    }

    setBgmVolume(vol) {
      this.bgmVolume = Math.max(0, Math.min(1, Number(vol)));
      this._syncBgmMasterGain();
      if (this.customAudioEl) {
        this.customAudioEl.volume = this.enabled ? Math.min(1, this.bgmVolume * 0.85 * this.bgmDuckScale) : 0;
      }
    }

    setBgmClimax(isClimax) {
      this.bgmTempoScale = isClimax ? 1.055 : 1.0;
      if (this.customAudioEl && this.bgmPlaying) {
        this.customAudioEl.playbackRate = this.bgmTempoScale;
      }
    }

    setBgmDuck(scale = 1.0) {
      this.bgmDuckScale = scale;
      this._syncBgmMasterGain();
      if (this.customAudioEl) {
        this.customAudioEl.volume = this.enabled ? Math.min(1, this.bgmVolume * 0.85 * this.bgmDuckScale) : 0;
      }
    }

    _syncBgmMasterGain() {
      if (!this.bgmBus || !this.ctx) return;
      const target = this.enabled ? this.bgmVolume * 0.55 * this.bgmDuckScale : 0.0001;
      this.bgmBus.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    }

    loadCustomBgmFile(file) {
      if (!file) return;
      if (this.customAudioUrl) {
        try { URL.revokeObjectURL(this.customAudioUrl); } catch (_) {}
      }
      this.customAudioUrl = URL.createObjectURL(file);
      this.customAudioName = file.name || '커스텀 BGM';
      const el = new Audio(this.customAudioUrl);
      el.loop = true;
      el.volume = Math.min(1, this.bgmVolume * 0.85);
      this.customAudioEl = el;
      this.bgmSelection = 'custom_file';
      if (this.bgmPlaying) {
        const wasPreview = this.bgmPreviewing;
        this.stopBgm();
        this.startRaceBgm({ preview: wasPreview });
      }
    }

    setEnabled(on) {
      this.enabled = !!on;
      if (on) {
        this.unlock();
        this._syncBgmMasterGain();
        if (this.customAudioEl && this.bgmPlaying) {
          this.customAudioEl.volume = Math.min(1, this.bgmVolume * 0.85 * this.bgmDuckScale);
        }
      } else {
        this._syncBgmMasterGain();
        if (this.customAudioEl) this.customAudioEl.volume = 0;
      }
    }

    startRaceBgm(opts = {}) {
      this._clearVictoryTimers();
      const trackId = this.getResolvedTrackId();
      if (trackId === 'off') return;

      this.unlock();
      this.bgmPreviewing = !!opts.preview;
      this.bgmTempoScale = 1.0;
      this.bgmDuckScale = 1.0;
      this._syncBgmMasterGain();

      if (trackId === 'custom_file' && this.customAudioEl) {
        this.stopBgm();
        this.bgmPlaying = true;
        this.bgmPreviewing = !!opts.preview;
        this.customAudioEl.currentTime = 0;
        this.customAudioEl.playbackRate = 1.0;
        this.customAudioEl.volume = this.enabled ? Math.min(1, this.bgmVolume * 0.85) : 0;
        this.customAudioEl.play().catch(() => {});
        return;
      }

      if (!this.ctx || !this.bgmBus) return;
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      this.bgmPlaying = true;
      this.bgmStep = 0;
      this.bgmNextNoteTime = this.ctx.currentTime + 0.03;
      this.bgmTimer = setInterval(() => this._scheduleBgmWindow(), 45);
      this._scheduleBgmWindow();
    }

    stopBgm() {
      this._clearVictoryTimers();
      this.bgmPlaying = false;
      this.bgmPreviewing = false;
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      if (this.customAudioEl) {
        try {
          this.customAudioEl.pause();
          this.customAudioEl.currentTime = 0;
        } catch (_) {}
      }
    }

    togglePreviewBgm() {
      if (this.bgmPlaying && this.bgmPreviewing) {
        this.stopBgm();
        return false;
      }
      this.stopBgm();
      if (this.getResolvedTrackId() === 'off') {
        this.bgmSelection = 'auto';
      }
      this.startRaceBgm({ preview: true });
      return true;
    }

    _clearVictoryTimers() {
      this.victoryTimers.forEach(clearTimeout);
      this.victoryTimers = [];
    }

    _scheduleBgmWindow() {
      if (!this.bgmPlaying || !this.ctx || !this.bgmBus) return;
      const trackId = this.getResolvedTrackId();
      const track = RPG_TRACKS[trackId];
      if (!track) return;

      const stepDur = (60 / (track.bpm * this.bgmTempoScale)) / 4; // 16th note duration
      const lookahead = 0.16;

      while (this.bgmNextNoteTime < this.ctx.currentTime + lookahead) {
        if (this.enabled && this.ctx.state === 'running') {
          this._playTrackStep(track, this.bgmStep, this.bgmNextNoteTime, stepDur);
        }
        this.bgmNextNoteTime += stepDur;
        this.bgmStep = (this.bgmStep + 1) % track.totalSteps;
      }
    }

    _playTrackStep(track, step, t, stepDur) {
      const bar = Math.floor(step / 16);
      const inBar = step % 16;
      const chord = track.chords[bar];

      // 1. Lead Melody
      const mel = track.melodyMap.get(step);
      if (mel && mel.freq > 0) {
        this._voiceLead(mel.freq, t, mel.dur * stepDur * 0.94, track.leadStyle);
      }

      // 2. Sparkling 16th JRPG Crystal/Piano Arpeggio
      const arpFreq = chord.arpFreqs[inBar % 4];
      if (arpFreq > 0) {
        const accent = (inBar % 4 === 0) ? 0.10 : 0.065;
        this._voiceArp(arpFreq, t, stepDur * 1.4, accent);
      }

      // 3. Polyphonic Harmony Pad / Brass Chord Hits
      if (inBar === 0 || (track.id === 'ff_chase' && (inBar === 6 || inBar === 12))) {
        const padDur = (track.id === 'ff_chase' && inBar !== 0) ? stepDur * 3.2 : stepDur * 14.5;
        this._voiceChord(chord.padFreqs, t, padDur, track.id === 'ff_chase' ? 0.085 : 0.065);
      }

      // 4. Driving 16th-Note RPG Bassline (Octave gallop pattern)
      const isBassHit = (inBar % 2 === 0) || inBar === 3 || inBar === 7 || inBar === 11 || inBar === 15;
      if (isBassHit) {
        const highOct = (inBar % 4 === 2) || inBar === 15;
        const bf = highOct ? chord.bassOctaveFreq : chord.bassFreq;
        this._voiceBass(bf, t, stepDur * 0.88, (inBar % 4 === 0) ? 0.22 : 0.15);
      }

      // 5. Console RPG Drum Groove
      if (inBar === 0 || inBar === 6 || inBar === 8 || (bar % 4 === 3 && inBar === 14)) {
        this._voiceDrum('kick', t);
      }
      if (inBar === 4 || inBar === 12 || (bar % 4 === 3 && inBar === 15)) {
        this._voiceDrum('snare', t);
      }
      if (inBar % 2 === 0) {
        this._voiceDrum(inBar % 4 === 2 ? 'openhat' : 'hat', t);
      }
      if (inBar === 0 && (bar === 0 || bar === 8)) {
        this._voiceDrum('crash', t);
      }
    }

    _voiceLead(freq, t, dur, style) {
      const ctx = this.ctx;
      const dest = this.bgmBus.input;

      if (style === 'pianoStrings') {
        // Crisp FM Piano/Bell attack + warm string sustain (TalesWeaver style)
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc1.type = 'triangle';
        osc2.type = 'sawtooth';
        osc1.frequency.setValueAtTime(freq, t);
        osc2.frequency.setValueAtTime(freq * 1.003, t);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(4200, t);
        filter.frequency.exponentialRampToValueAtTime(1900, t + Math.min(0.22, dur));

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.21, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.11, t + Math.min(0.12, dur * 0.5));
        gain.gain.exponentialRampToValueAtTime(0.0008, t + dur + 0.04);

        const o2Gain = ctx.createGain();
        o2Gain.gain.value = 0.38;
        osc1.connect(filter);
        osc2.connect(o2Gain).connect(filter);
        filter.connect(gain).connect(dest);
        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + dur + 0.05);
        osc2.stop(t + dur + 0.05);
        return;
      }

      // 'rockViolin' (Ys) or 'brassHero' (FF/Chrono)
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      oscA.type = 'sawtooth';
      oscB.type = style === 'brassHero' ? 'square' : 'sawtooth';
      oscA.frequency.setValueAtTime(freq, t);
      oscB.frequency.setValueAtTime(freq, t);
      oscA.detune.setValueAtTime(-7, t);
      oscB.detune.setValueAtTime(7, t);

      // Expressive delayed vibrato on sustained notes
      if (dur > 0.22) {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(5.8, t);
        lfoGain.gain.setValueAtTime(0.01, t);
        lfoGain.gain.linearRampToValueAtTime(freq * 0.011, t + 0.14);
        lfo.connect(lfoGain);
        lfoGain.connect(oscA.frequency);
        lfoGain.connect(oscB.frequency);
        lfo.start(t);
        lfo.stop(t + dur + 0.05);
      }

      filter.type = 'lowpass';
      filter.Q.value = style === 'rockViolin' ? 2.2 : 1.4;
      filter.frequency.setValueAtTime(1200, t);
      filter.frequency.exponentialRampToValueAtTime(style === 'rockViolin' ? 4400 : 3500, t + 0.035);
      filter.frequency.exponentialRampToValueAtTime(2200, t + dur);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.17, t + 0.016);
      gain.gain.setValueAtTime(0.15, t + Math.max(0.02, dur - 0.04));
      gain.gain.exponentialRampToValueAtTime(0.0008, t + dur + 0.035);

      const mixB = ctx.createGain();
      mixB.gain.value = style === 'brassHero' ? 0.55 : 0.85;
      oscA.connect(filter);
      oscB.connect(mixB).connect(filter);
      filter.connect(gain).connect(dest);

      oscA.start(t);
      oscB.start(t);
      oscA.stop(t + dur + 0.05);
      oscB.stop(t + dur + 0.05);
    }

    _voiceArp(freq, t, dur, peak) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      osc.connect(gain).connect(this.bgmBus.input);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }

    _voiceChord(freqs, t, dur, peak) {
      const ctx = this.ctx;
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1750, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      filter.connect(gain).connect(this.bgmBus.input);

      freqs.forEach((f, idx) => {
        if (!f) return;
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(f, t);
        osc.detune.setValueAtTime((idx - 1) * 5, t);
        osc.connect(filter);
        osc.start(t);
        osc.stop(t + dur + 0.03);
      });
    }

    _voiceBass(freq, t, dur, peak) {
      if (!freq) return;
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      filter.type = 'lowpass';
      filter.Q.value = 2.4;
      filter.frequency.setValueAtTime(1100, t);
      filter.frequency.exponentialRampToValueAtTime(240, t + dur);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(filter).connect(gain).connect(this.bgmBus.input);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }

    _voiceDrum(type, t) {
      const ctx = this.ctx;
      const dest = this.bgmBus.input;
      if (type === 'kick') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.exponentialRampToValueAtTime(44, t + 0.09);
        gain.gain.setValueAtTime(0.32, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
        osc.connect(gain).connect(dest);
        osc.start(t);
        osc.stop(t + 0.12);
        return;
      }
      if (!this.noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      if (type === 'snare') {
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1900, t);
        filter.Q.value = 0.8;
        gain.gain.setValueAtTime(0.19, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        src.connect(filter).connect(gain).connect(dest);
        src.start(t);
        src.stop(t + 0.14);

        const body = ctx.createOscillator();
        const bGain = ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(195, t);
        body.frequency.exponentialRampToValueAtTime(105, t + 0.06);
        bGain.gain.setValueAtTime(0.15, t);
        bGain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
        body.connect(bGain).connect(dest);
        body.start(t);
        body.stop(t + 0.08);
      } else if (type === 'hat' || type === 'openhat') {
        const dur = type === 'openhat' ? 0.095 : 0.04;
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(6500, t);
        gain.gain.setValueAtTime(type === 'openhat' ? 0.08 : 0.055, t);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
        src.connect(filter).connect(gain).connect(dest);
        src.start(t);
        src.stop(t + dur + 0.01);
      } else if (type === 'crash') {
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(3800, t);
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.55);
        src.connect(filter).connect(gain).connect(dest);
        src.start(t);
        src.stop(t + 0.58);
      }
    }

    _now() {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return null;
      return this.ctx.currentTime;
    }

    playCountdown(step) {
      const t = this._now();
      if (t === null) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const isGo = step === 'GO!';
      osc.type = isGo ? 'sawtooth' : 'triangle';
      const baseFreq = step === '3' ? 440 : step === '2' ? 493.88 : step === '1' ? 587.33 : 880;
      osc.frequency.setValueAtTime(baseFreq, t);
      if (isGo) osc.frequency.exponentialRampToValueAtTime(1318.5, t + 0.18);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(isGo ? 0.22 : 0.15, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (isGo ? 0.38 : 0.20));
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + (isGo ? 0.4 : 0.22));
    }

    playGateOpen() {
      const t = this._now();
      if (t === null) return;
      [330, 440, 659.25].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + i * 0.045);
        gain.gain.setValueAtTime(0.001, t + i * 0.045);
        gain.gain.linearRampToValueAtTime(0.14, t + i * 0.045 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.045 + 0.22);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(t + i * 0.045);
        osc.stop(t + i * 0.045 + 0.25);
      });
    }

    playPegHit(speed) {
      const t = this._now();
      if (t === null || t - this.lastPegTime < 0.035) return;
      this.lastPegTime = t;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const note = this.pentatonic[Math.floor(Math.random() * this.pentatonic.length)];
      const vol = Math.min(0.09, Math.max(0.025, speed / 7000));
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, t);
      osc.frequency.exponentialRampToValueAtTime(note * 1.06, t + 0.06);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    }

    playBumperHit() {
      const t = this._now();
      if (t === null || t - this.lastBumperTime < 0.045) return;
      this.lastBumperTime = t;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc2.type = 'sine';
      const base = 240 + Math.random() * 70;
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 2.5, t + 0.08);
      osc.frequency.exponentialRampToValueAtTime(base * 1.4, t + 0.16);
      osc2.frequency.setValueAtTime(base * 2, t);
      osc2.frequency.exponentialRampToValueAtTime(base * 3.8, t + 0.12);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc2.start(t);
      osc.stop(t + 0.19);
      osc2.stop(t + 0.19);
    }

    playWaterwheelHit() {
      const t = this._now();
      if (t === null || t - this.lastWheelTime < 0.065) return;
      this.lastWheelTime = t;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(165, t);
      osc.frequency.exponentialRampToValueAtTime(95, t + 0.07);
      gain.gain.setValueAtTime(0.055, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.085);
    }

    playShortcutEnter() {
      const t = this._now();
      if (t === null) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, t);
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(1480, t + 0.34);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      osc.connect(filter).connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    }

    playSpringLaunch() {
      const t = this._now();
      if (t === null) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(760, t + 0.19);
      gain.gain.setValueAtTime(0.19, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    }

    playTeleport(isForward = true) {
      const t = this._now();
      if (t === null) return;
      const freqs = isForward ? [440, 659.25, 987.77, 1318.5] : [880, 622.25, 440, 293.66];
      freqs.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t + i * 0.04);
        osc.frequency.exponentialRampToValueAtTime(f * (isForward ? 1.35 : 0.78), t + i * 0.04 + 0.12);
        gain.gain.setValueAtTime(0.001, t + i * 0.04);
        gain.gain.linearRampToValueAtTime(0.13, t + i * 0.04 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.04 + 0.16);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(t + i * 0.04);
        osc.stop(t + i * 0.04 + 0.18);
      });
    }

    playShatter() {
      const t = this._now();
      if (t === null) return;
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.24);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1600, t);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.22, t);
      nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      noise.connect(hp).connect(nGain).connect(this.ctx.destination);
      noise.start(t);

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + 0.22);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.23);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    }

    playRevive() {
      const t = this._now();
      if (t === null) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t + i * 0.055);
        gain.gain.setValueAtTime(0.001, t + i * 0.055);
        gain.gain.linearRampToValueAtTime(0.12, t + i * 0.055 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.055 + 0.26);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(t + i * 0.055);
        osc.stop(t + i * 0.055 + 0.28);
      });
    }

    playRankSwap() {
      const t = this._now();
      if (t === null) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, t);
      osc.frequency.setValueAtTime(290, t);
      osc.frequency.exponentialRampToValueAtTime(1180, t + 0.16);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.30);
      osc.frequency.exponentialRampToValueAtTime(1400, t + 0.48);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.54);
      osc.connect(filter).connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.56);
    }

    playMystery() {
      const t = this._now();
      if (t === null) return;
      [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t + i * 0.045);
        gain.gain.setValueAtTime(0.12, t + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.045 + 0.14);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(t + i * 0.045);
        osc.stop(t + i * 0.045 + 0.16);
      });
    }

    playPhotoFinish() {
      this.setBgmDuck(0.32);
      const t = this._now();
      if (t === null) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(130, t);
      osc.frequency.exponentialRampToValueAtTime(58, t + 0.48);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.55);
    }

    // Full JRPG 〈Victory Fanfare〉 (FF-style: Ta-da-da-DAA! — Ab - Bb - C-Bb-C!!)
    playWinFanfare() {
      this.stopBgm();
      const t = this._now();
      if (t === null) return;
      this._initBgmBus();

      const brassNotes = [
        // Triplet pickup + triumphant C5 hold!
        { notes: ['C5', 'E4'], d: 0.00, l: 0.11 },
        { notes: ['C5', 'G4'], d: 0.12, l: 0.11 },
        { notes: ['C5', 'E4'], d: 0.24, l: 0.11 },
        { notes: ['C5', 'G4', 'E4', 'C3'], d: 0.36, l: 0.42 },
        // Heroic Ab major -> Bb major -> C major resolution!
        { notes: ['Ab4', 'Eb4', 'C4', 'Ab2'], d: 0.80, l: 0.38 },
        { notes: ['Bb4', 'F4', 'D4', 'Bb2'], d: 1.20, l: 0.38 },
        { notes: ['C5', 'E4', 'C3'], d: 1.60, l: 0.22 },
        { notes: ['Bb4', 'D4'], d: 1.85, l: 0.14 },
        { notes: ['C5', 'G4', 'E4', 'C4', 'C3'], d: 2.02, l: 1.15 },
      ];

      brassNotes.forEach((ev) => {
        ev.notes.forEach((name, idx) => {
          const freq = m2f(N(name));
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();
          osc.type = idx === 0 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(freq, t + ev.d);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(3400, t + ev.d);
          const vol = idx === 0 ? 0.16 : 0.10;
          gain.gain.setValueAtTime(0.001, t + ev.d);
          gain.gain.linearRampToValueAtTime(vol, t + ev.d + 0.018);
          gain.gain.exponentialRampToValueAtTime(0.0005, t + ev.d + ev.l);
          osc.connect(filter).connect(gain).connect(this.ctx.destination);
          osc.start(t + ev.d);
          osc.stop(t + ev.d + ev.l + 0.03);
        });
      });

      if (this.bgmBus) {
        this._voiceDrum('crash', t + 0.36);
        this._voiceDrum('crash', t + 2.02);
      }
    }
  }

  global.ArcadeAudio = ArcadeAudio;
  global.RPG_BGM_TRACKS = RPG_TRACKS;
})(window);
