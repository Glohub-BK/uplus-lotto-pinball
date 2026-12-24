// Synthesized Retro Arcade / 3D Pinball Web Audio Engine (Zero external assets)
(function (global) {
  class ArcadeAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.lastPegTime = 0;
      this.lastWheelTime = 0;
      this.lastBumperTime = 0;
      this.pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    }

    unlock() {
      if (!this.enabled) return;
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
      } catch (_) {}
    }

    setEnabled(on) {
      this.enabled = !!on;
      if (on) this.unlock();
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
      osc.type = isGo ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(isGo ? 880 : 440, t);
      if (isGo) osc.frequency.exponentialRampToValueAtTime(1318.5, t + 0.18);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(isGo ? 0.2 : 0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (isGo ? 0.38 : 0.18));
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + (isGo ? 0.4 : 0.2));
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
      // Glass burst noise + descending metallic crunch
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

      // Sub impact thud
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
      // Dramatic reversal siren + power chord!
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

    playWinFanfare() {
      const t = this._now();
      if (t === null) return;
      const melody = [
        { f: 523.25, d: 0.0, l: 0.13 },
        { f: 659.25, d: 0.11, l: 0.13 },
        { f: 783.99, d: 0.22, l: 0.13 },
        { f: 1046.5, d: 0.34, l: 0.45 },
        { f: 783.99, d: 0.34, l: 0.45 },
        { f: 659.25, d: 0.34, l: 0.45 },
        { f: 1318.5, d: 0.52, l: 0.55 },
      ];
      melody.forEach((n) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.f, t + n.d);
        gain.gain.setValueAtTime(0.001, t + n.d);
        gain.gain.linearRampToValueAtTime(0.14, t + n.d + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + n.d + n.l);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(t + n.d);
        osc.stop(t + n.d + n.l + 0.04);
      });
    }
  }

  global.ArcadeAudio = ArcadeAudio;
})(window);
