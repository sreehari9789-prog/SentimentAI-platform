<?php
/**
 * Signup API
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';
require_once '../includes/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$firstName = $input['first_name'] ?? '';
$lastName = $input['last_name'] ?? '';
$email = $input['email'] ?? '';
$username = $input['username'] ?? '';
$department = $input['department'] ?? '';
$password = $input['password'] ?? '';

// Validate input
if (empty($firstName) || empty($lastName) || empty($email) || empty($username) || empty($department) || empty($password)) {
    echo json_encode(['success' => false, 'error' => 'All fields are required']);
    exit;
}

// Validate email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'error' => 'Invalid email format']);
    exit;
}

// Validate password strength
if (strlen($password) < 8) {
    echo json_encode(['success' => false, 'error' => 'Password must be at least 8 characters']);
    exit;
}

// Check if username exists
$checkUsername = getRecord("SELECT id FROM users WHERE username = ?", 's', [$username]);
if ($checkUsername) {
    echo json_encode(['success' => false, 'error' => 'Username already taken']);
    exit;
}

// Check if email exists
$checkEmail = getRecord("SELECT id FROM users WHERE email = ?", 's', [$email]);
if ($checkEmail) {
    echo json_encode(['success' => false, 'error' => 'Email already registered']);
    exit;
}

// Hash password
$passwordHash = password_hash($password, PASSWORD_DEFAULT);

// Full name
$fullName = $firstName . ' ' . $lastName;

// Insert user
$sql = "INSERT INTO users (username, email, password_hash, full_name, department, role, created_at) 
        VALUES (?, ?, ?, ?, ?, 'employee', NOW())";

$userId = insertData($sql, 'sssss', [
    $username,
    $email,
    $passwordHash,
    $fullName,
    $department
]);

if (!$userId) {
    echo json_encode(['success' => false, 'error' => 'Failed to create account']);
    exit;
}

// Log activity
$logSql = "INSERT INTO activity_logs (user_id, action, details, ip_address, user_agent) 
           VALUES (?, 'signup', 'User registered', ?, ?)";
insertData($logSql, 'iss', [
    $userId,
    $_SERVER['REMOTE_ADDR'] ?? null,
    $_SERVER['HTTP_USER_AGENT'] ?? null
]);

echo json_encode([
    'success' => true,
    'user_id' => $userId,
    'message' => 'Account created successfully'
]);
?>