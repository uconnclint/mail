class LeaderboardScene extends Phaser.Scene {
  constructor() {
    super('LeaderboardScene');
  }

  create() {
    this.add.rectangle(512, 384, 1024, 768, 0x0D1B2A);
    this.add.image(920, 130, 'vault_door').setDisplaySize(260, 260).setAlpha(0.16);
    this.add.text(512, 88, 'Daily Leaderboard', {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '60px',
      color: '#F59E0B',
    }).setOrigin(0.5);
    this.statusText = this.add.text(512, 190, 'Loading scores...', {
      fontFamily: '"Nunito", sans-serif',
      fontSize: '26px',
      color: '#F0F4F8',
      fontStyle: '800',
    }).setOrigin(0.5);
    this.rowsContainer = this.add.container(180, 240);
    this.fetchLeaderboard();
    this.createButton(512, 690, 180, 54, 'Back', 0x3B82F6, () => this.scene.start('TitleScene'));
  }

  async fetchLeaderboard() {
    const fallback = this.getLocalScore();
    try {
      const apiBase = window.location.hostname === 'localhost'
        ? 'http://localhost/letter-locks/api'
        : '/letter-locks/api';
      const today = new PuzzleManager([]).getTodayString();
      const res = await fetch(`${apiBase}/leaderboard.php?date=${today}`);
      if (!res.ok) throw new Error('Leaderboard request failed');
      const data = await res.json();
      this.renderScores(data.scores || fallback);
    } catch (error) {
      this.renderScores(fallback);
    }
  }

  getLocalScore() {
    const raw = localStorage.getItem('letterLocks_lastSubmission');
    if (!raw) return [];
    try {
      const item = JSON.parse(raw);
      return [{
        initials: item.initials,
        school: item.school,
        score: item.score,
        word_count: item.word_count,
        vault_word_found: item.vault_word_found,
      }];
    } catch (error) {
      return [];
    }
  }

  renderScores(scores) {
    this.rowsContainer.removeAll(true);
    if (!scores.length) {
      this.statusText.setText('No scores yet today. Be the first!');
      return;
    }
    this.statusText.setText('Today');

    scores.slice(0, 12).forEach((entry, index) => {
      const y = index * 38;
      const back = this.add.rectangle(0, y, 670, 32, 0x0A1628, 0.92)
        .setOrigin(0, 0)
        .setStrokeStyle(1, 0x1E3A5F, 0.8);
      const color = this.getSchoolColor(entry.school);
      const schoolPill = this.add.rectangle(250, y + 16, 92, 24, color).setOrigin(0.5);
      const rowText = this.add.text(16, y + 16, `#${index + 1}`, {
        fontFamily: '"Boogaloo", sans-serif',
        fontSize: '23px',
        color: '#F59E0B',
      }).setOrigin(0, 0.5);
      const initials = this.add.text(90, y + 16, entry.initials, {
        fontFamily: '"Nunito", sans-serif',
        fontSize: '20px',
        color: '#F0F4F8',
        fontStyle: '800',
      }).setOrigin(0, 0.5);
      const school = this.add.text(250, y + 16, entry.school, {
        fontFamily: '"Nunito", sans-serif',
        fontSize: '16px',
        color: '#0A1628',
        fontStyle: '800',
      }).setOrigin(0.5);
      const score = this.add.text(390, y + 16, `${entry.score} pts`, {
        fontFamily: '"Nunito", sans-serif',
        fontSize: '20px',
        color: '#F0F4F8',
        fontStyle: '800',
      }).setOrigin(0, 0.5);
      const words = this.add.text(520, y + 16, `${entry.word_count} words${entry.vault_word_found ? '  V' : ''}`, {
        fontFamily: '"Nunito", sans-serif',
        fontSize: '18px',
        color: '#F0F4F8',
      }).setOrigin(0, 0.5);
      this.rowsContainer.add([back, rowText, initials, schoolPill, school, score, words]);
    });
  }

  getSchoolColor(school) {
    if (school === 'South') return 0x10B981;
    if (school === 'West') return 0xA855F7;
    return 0x3B82F6;
  }

  createButton(x, y, width, height, label, color, callback) {
    const button = this.add.container(x, y);
    const rect = this.add.rectangle(0, 0, width, height, color).setOrigin(0.5);
    const text = this.add.text(0, 0, label, {
      fontFamily: '"Boogaloo", sans-serif',
      fontSize: '28px',
      color: '#F0F4F8',
    }).setOrigin(0.5);
    const zone = this.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', callback);
    button.add([rect, text, zone]);
    button.setSize(width, height);
    return button;
  }
}
