export class ReadAloudManager {
  constructor(saveManager) {
    this.saveManager = saveManager;
    this.synth = typeof window !== "undefined" ? window.speechSynthesis : null;
    this.lastText = "";
  }

  isAvailable() {
    return Boolean(this.synth && window.SpeechSynthesisUtterance);
  }

  isEnabled() {
    return this.saveManager.getSettings().readAloudOn;
  }

  setEnabled(enabled) {
    this.saveManager.updateSettings({ readAloudOn: enabled });
  }

  getRate() {
    return this.saveManager.getSettings().speechRate;
  }

  setRate(rate) {
    this.saveManager.updateSettings({ speechRate: rate });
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
