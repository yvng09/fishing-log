<?php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../src/UserModel.php';

//read the json the browser sends
$data = json_decode(file_get_contents('php://input'), true);
$username = strtolower(trim($data['username'] ?? ''));
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

//validate before touching database
if ($username === '' || $email === '' || $password === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Username, email and password are required.']);
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['error' => 'Enter a valid email.']);
    exit;
}
if (strlen($password) < 4) {
    http_response_code(400);
    echo json_encode(['error' => 'Password must be at least 4 characters.']);
    exit;
}

//create user
try {
    
}