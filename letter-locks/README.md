# Letter Locks

Letter Locks is a Phaser 3 daily word game for grades 3-4. Students build words from a 3x3 vault of letters and every accepted word must include at least one locked letter.

## Run Locally

This project uses CDN scripts and has no build step. Run it from a static server so JSON data loads correctly:

```sh
cd letter-locks
python3 -m http.server 5174
```

Then open `http://localhost:5174`.

## Current Sprint Status

- Sprint 1 playable skeleton is scaffolded.
- Placeholder textures are generated in `BootScene`.
- Sample `wordlist.json` and `daily_puzzles.json` are included for local testing.
- Score submission currently stores a local fallback entry and then opens `ResultScene`.
- PHP backend files are scaffolded for Dreamhost deployment.

## Backend Setup

Create the MySQL table:

```sql
CREATE DATABASE IF NOT EXISTS letter_locks;
USE letter_locks;

CREATE TABLE scores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  initials VARCHAR(3) NOT NULL,
  school ENUM('East', 'South', 'West') NOT NULL,
  score INT NOT NULL,
  word_count INT NOT NULL,
  vault_word_found TINYINT(1) DEFAULT 0,
  puzzle_date DATE NOT NULL,
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_puzzle_date (puzzle_date),
  INDEX idx_score_date (puzzle_date, score DESC)
);
```

Update `api/db_config.php` on the server with real Dreamhost credentials. It is ignored by `.gitignore`.

## Next Steps

- Wire the score modal to POST to `api/submit.php` once the backend is live.
- Add date tabs and a masked scroll list to `LeaderboardScene`.
- Replace placeholder textures with final Gemini PNG assets.
- Expand `daily_puzzles.json` and curate a production word list.
