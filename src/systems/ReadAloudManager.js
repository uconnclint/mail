import { CE } from "../engine-bridge.js";

// Settings (readAloud on/off, speechRate) are backed by CE.settings —
// single source of truth, same pattern as AudioManager.js. Everything
// else here (SpeechSynthesis playback itself) is UNCHANGED — this
// migration keeps ReadAloudManager's own SpeechSynthesis internals
// rather than adopting core/speech.js's clip-bank+TTS-fallback system.
export class ReadAloudManager {
  constructor() {
    this.synth = typeof window !== "undefined" ? window.speechSynthesis : null;
    this.lastText = "";
  }

  isAvailable() {
    return Boolean(this.synth && window.SpeechSynthesisUtterance);
  }

  isEnabled() {
    try {
      return !!CE.settings.get('readAloud');
    } catch {
      return false;
    }
  }

  setEnabled(enabled) {
    CE.settings.set('readAloud', enabled);
  }

  getRate() {
    try {
      const rate = CE.settings.get('speechRate');
      return typeof rate === 'number' ? rate : 1;
    } catch {
      return 1;
    }
  }

  setRate(rate) {
    CE.settings.set('speechRate', rate);
  }

  speak(text, options = {}) {
    if (!text || !this.isAvailable() || !this.isEnabled()) {
      return false;
    }

    const utterance = new SpeechSynthesisUtterance(text);

    if (options.interrupt !== false) {
      this.stop();
    }

    utterance.rate = options.rate || this.getRate();
    utterance.pitch = options.pitch || 1.02;
    utterance.volume = 1;
    this.lastText = text;
    this.synth.speak(utterance);
    return true;
  }

  stop() {
    if (this.synth) {
      this.synth.cancel();
    }
  }
}
