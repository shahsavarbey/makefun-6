// every sound in VOID BLOOM is synthesised live; there are no audio assets.
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.musicTimer = null;
    this.step = 0;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.35;
      this.master.connect(this.ctx.destination);
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  tone(freq, dur, type = 'square', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ensure()) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), now + dur);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(gain);
      gain.connect(this.master);

      osc.start(now);
      osc.stop(now + dur);
    } catch {}
  }

  noise(dur, vol = 0.3, delay = 0) {
    if (!this.ensure()) return;
    try {
      const now = this.ctx.currentTime + delay;
      const bufferSize = this.ctx.sampleRate * dur;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, now);
      filter.frequency.exponentialRampToValueAtTime(100, now + dur);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);

      source.start(now);
      source.stop(now + dur);
    } catch {}
  }

  shoot() {
    this.tone(880, 0.08, 'square', 0.06, 220);
  }

  hit() {
    this.tone(200, 0.05, 'sawtooth', 0.08, 90);
  }

  boom(big = false) {
    this.noise(big ? 0.5 : 0.25, big ? 0.5 : 0.3);
    this.tone(big ? 90 : 130, big ? 0.5 : 0.25, 'triangle', 0.4, 40);
  }

  pickup() {
    this.tone(1320, 0.08, 'sine', 0.08);
    this.tone(1760, 0.08, 'sine', 0.08, null, 0.05);
  }

  blast() {
    this.tone(160, 0.45, 'sawtooth', 0.35, 1200);
    this.noise(0.45, 0.3);
  }

  hurt() {
    this.tone(320, 0.3, 'sawtooth', 0.3, 60);
    this.noise(0.2, 0.2);
  }

  waveHorn() {
    this.tone(196, 0.18, 'square', 0.15);
    this.tone(262, 0.18, 'square', 0.15, null, 0.12);
  }

  startMusic() {
    if (this.musicTimer || !this.ensure()) return;
    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.muted) return;
      const bassNotes = [55, 55, 65.4, 49];
      const arpNotes = [440, 523.25, 659.25, 783.99];

      const bassFreq = bassNotes[this.step % bassNotes.length];
      this.tone(bassFreq, 0.2, 'triangle', 0.16);

      if (this.step % 2 === 0) {
        const arpFreq = arpNotes[Math.floor(this.step / 2) % arpNotes.length];
        this.tone(arpFreq, 0.15, 'sine', 0.05);
      }

      this.step++;
    }, 210);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.step = 0;
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) {
      this.master.gain.value = m ? 0 : 0.35;
    }
  }
}
