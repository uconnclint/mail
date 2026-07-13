<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['error' => 'Method not allowed']);
  exit;
}

require_once 'db_config.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!is_array($data)) {
  http_response_code(400);
  echo json_encode(['error' => 'Invalid JSON']);
  exit;
}

$initials = strtoupper(trim($data['initials'] ?? ''));
$school = $data['school'] ?? '';
$score = intval($data['score'] ?? 0);
$wordCount = intval($data['word_count'] ?? 0);
$vaultFound = isset($data['vault_word_found']) ? (int)(bool)$data['vault_word_found'] : 0;
$puzzleDate = $data['puzzle_date'] ?? date('Y-m-d');

if (!preg_match('/^[A-Z]{1,3}$/', $initials)) {
  http_response_code(400);
  echo json_encode(['error' => 'Invalid initials']);
  exit;
}

if (!in_array($school, ['East', 'South', 'West'], true)) {
  http_response_code(400);
  echo json_encode(['error' => 'Invalid school']);
  exit;
}

if ($score < 0 || $score > 500) {
  http_response_code(400);
  echo json_encode(['error' => 'Invalid score']);
  exit;
}

if ($wordCount < 0 || $wordCount > 250) {
  http_response_code(400);
  echo json_encode(['error' => 'Invalid word count']);
  exit;
}

if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $puzzleDate)) {
  $puzzleDate = date('Y-m-d');
}

$today = new DateTimeImmutable('today');
$submittedDate = DateTimeImmutable::createFromFormat('Y-m-d', $puzzleDate);
if (!$submittedDate || $submittedDate < $today->modify('-1 day') || $submittedDate > $today) {
  http_response_code(400);
  echo json_encode(['error' => 'Invalid puzzle date']);
  exit;
}

try {
  $pdo = new PDO(
    'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
    DB_USER,
    DB_PASS,
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
  );

  $stmt = $pdo->prepare(
    'INSERT INTO scores (initials, school, score, word_count, vault_word_found, puzzle_date)
     VALUES (:initials, :school, :score, :word_count, :vault_found, :puzzle_date)'
  );
  $stmt->execute([
    ':initials' => $initials,
    ':school' => $school,
    ':score' => $score,
    ':word_count' => $wordCount,
    ':vault_found' => $vaultFound,
    ':puzzle_date' => $puzzleDate,
  ]);

  echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
} catch (PDOException $e) {
  http_response_code(500);
  echo json_encode(['error' => 'Database error']);
}
