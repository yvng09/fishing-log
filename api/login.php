<?php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../src/UserModel.php';

//read the json the browser sends
$data = json_decode(file_get_contents('php://input'), true);
$username = strtolower(trim($data['username'] ?? ''));
$password = $data['password'] ?? '';

if ($username === '' || $password === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Enter a username and password.']);
    exit;
}

//look up the user then check the password against the stored hash
$users = new UserModel();
$user = $users->findByUsername($username);

if (!$user || !password_verify($password, $user['password_hash'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Wrong username or password.']);
    exit;
}

//login
$_SESSION['user_id'] = (int) $user['user_id'];
$_SESSION['username'] = $user['username'];
echo json_encode(['ok' => true, 'username' => $user['username']]);