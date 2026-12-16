<?php
require_once __DIR__ . '/../src/auth.php';
header('Content-Type: application/json');
$userId = requireLogin();
echo json_encode(['user_id' => $userId, 'username' => $_SESSION['username'] ?? '']);
