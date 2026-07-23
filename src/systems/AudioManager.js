import { CE } from "../engine-bridge.js";

const CUE_LIBRARY = {
  click: [
    { frequency: 520, duration: 0.05, type: "triangle", gain: 0.08 },
    { frequency: 660, duration: 0.04, type: "triangle", gain: 0.06, delay: 0.04 },
  ],
  pickup: [
    { frequency: 420, duration: 0.05, type: "square", gain: 0.07 },
    { frequency: 540, duration: 0.04, type: "triangle", gain: 0.05, delay: 0.04 },
  ],
  drop: [
    { frequency: 320, duration: 0.08, type: "sine", gain: 0.08 },
  ],
  correct: [
    { frequency: 523.25, duration: 0.08, type: "triangle", gain: 0.08 },
    { frequency: 659.25, duration: 0.08, type: "triangle", gain: 0.07, delay: 0.08 },
    { frequency: 783.99, duration: 0.1, type: "triangle", gain: 0.06, delay: 0.16 },
  ],
  incorrect: [
    { frequency: 240, duration: 0.1, type: "sawtooth", gain: 0.05 },
    { frequency: 180, duration: 0.12, type: "sawtooth", gain: 0.04, delay: 0.1 },
  ],
  badge: [
    { frequency: 659.25, duration: 0.08, type: "triangle", gain: 0.08 },
    { frequency: 880, duration: 0.08, type: "triangle", gain: 0.07, delay: 0.08 },
    { frequency: 1046.5, duration: 0.16, type: "triangle", gain: 0.06, delay: 0.16 },
  ],
};

export class AudioManager {
  constructor() {
    this.context = null;
    this.masterGain = null;
    this.unlocked = false;
  }

  ensureContext() {
    if (this.context) {
      return this.context;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      return null;
    }

    this.context = new AudioContextClass();
    this.masterGain = this.context.createGain();
    this.masterGain.gain.value = 0.75;
    this.masterGain.connect(this.context.destination);
    return this.context;
  }

  unlock() {
    const context = this.ensureContext();

    if (!context) {
      return;
    }

    if (context.state === "suspended") {
      context.resume();
    }

    this.unlocked = true;
  }

  // Reads live from CE.settings ('muted') every call — no local cache to
  // go stale, single source of truth (same pattern as netrunner's
  // MusicManager.isMuted()). INVERTED from the stored key on purpose:
  // "enabled" here means audible, CE.settings stores the portfolio-wide
  // `muted` flag (Q11: every game starts muted; a kid's tap to enable
  // sound persists per device). A returning player's pre-engine
  // soundOn choice was already adopted into `muted` once, before this
  // class is ever constructed, by engine-bridge.js's
  // legacySettingsReaders — see that file's readLegacySettings.
  isEnabled() {
    try {
      return !CE.settings.get('muted');
    } catch {
      return false; // fail toward silent, never toward surprise sound
    }
  }

  setEnabled(enabled) {
    CE.settings.set('muted', !enabled);
  }

  playCue(cueName) {
    if (!this.isEnabled()) {
      return;
    }

    const context = this.ensureContext();
    const cue = CUE_LIBRARY[cueName];

    if (!context || !cue) {
      return;
    }

    if (context.state === "suspended") {
      context.resume();
    }

    const startTime = context.currentTime;

    cue.forEach((note) => {
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();
      const noteStart = startTime + (note.delay || 0);
      const noteEnd = noteStart + note.duration;

      oscillator.type = note.type || "triangle";
      oscillator.frequency.setValueAtTime(note.frequency, noteStart);

      gainNode.gain.setValueAtTime(0.0001, noteStart);
      gainNode.gain.linearRampToValueAtTime(note.gain || 0.05, noteStart + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, noteEnd);

      oscillator.connect(gainNode);
      gainNode.connect(this.masterGain);

      oscillator.start(noteStart);
      oscillator.stop(noteEnd + 0.02);
    });
  }
}
