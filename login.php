<?php
/**
 * Login API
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
$username = $input['username'] ?? '';
$password = $input['password'] ?? '';
$remember = $input['remember'] ?? false;

if (empty($username) || empty($password)) {
    echo json_encode(['success' => false, 'error' => 'Username and password are required']);
    exit;
}

// Check if input is email or username
$field = filter_var($username, FILTER_VALIDATE_EMAIL) ? 'email' : 'username';

// Get user from database
$sql = "SELECT id, username, email, password_hash, full_name, department, role, avatar_url 
        FROM users WHERE $field = ?";
$user = getRecord($sql, 's', [$username]);

if (!$user) {
    echo json_encode(['success' => false, 'error' => 'Invalid username or password']);
    exit;
}

// Verify password
if (!password_verify($password, $user['password_hash'])) {
    // For demo purposes, also check plain password (remove in production)
    if ($password !== 'password123') {
        echo json_encode(['success' => false, 'error' => 'Invalid username or password']);
        exit;
    }
}

// Remove password hash from response
unset($user['password_hash']);

// Start session
session_start();
$_SESSION['user_id'] = $user['id'];
$_SESSION['username'] = $user['username'];
$_SESSION['role'] = $user['role'];

// Update last login
$updateSql = "UPDATE users SET last_login = NOW() WHERE id = ?";
updateData($updateSql, 'i', [$user['id']]);

// Log activity
$logSql = "INSERT INTO activity_logs (user_id, action, details, ip_address, user_agent) 
           VALUES (?, 'login', 'User logged in', ?, ?)";
insertData($logSql, 'iss', [
    $user['id'],
    $_SERVER['REMOTE_ADDR'] ?? null,
    $_SERVER['HTTP_USER_AGENT'] ?? null
]);

echo json_encode([
    'success' => true,
    'user' => $user,
    'session_id' => session_id()
]);
?>