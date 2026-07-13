<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once 'db_config.php';

$date = $_GET['date'] ?? date('Y-m-d');
if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
  $date = date('Y-m-d');
}

try {
  $pdo = new PDO(
    'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
    DB_USER,
    DB_PASS,
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
  );

  $stmt = $pdo->prepare(
    'SELECT initials, school, score, word_count, vault_word_found, submitted_at
     FROM scores
     WHERE puzzle_date = :date
     ORDER BY score DESC, word_count DESC, submitted_at ASC
     LIMIT 20'
  );
  $stmt->execute([':date' => $date]);
  $scores = $stmt->fetchAll(PDO::FETCH_ASSOC);

  $datesStmt = $pdo->query(
    'SELECT DISTINCT puzzle_date
     FROM scores
     WHERE puzzle_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
     ORDER BY puzzle_date DESC
     LIMIT 7'
  );
  $availableDates = $datesStmt->fetchAll(PDO::FETCH_COLUMN);

  echo json_encode([
    'date' => $date,
    'scores' => $scores,
    'available_dates' => $availableDates,
  ]);
} catch (PDOException $e) {
  http_response_code(500);
  echo json_encode(['error' => 'Database error']);
}
