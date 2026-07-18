<?php
/**
 * Authentication Functions
 */

session_start();

require_once '../config/database.php';

/**
 * Check if user is logged in
 */
function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

/**
 * Get current user
 */
function getCurrentUser() {
    if (!isLoggedIn()) {
        return null;
    }
    
    $sql = "SELECT * FROM users WHERE id = ?";
    return getRecord($sql, 'i', [$_SESSION['user_id']]);
}

/**
 * Login user
 */
function login($email, $password) {
    $sql = "SELECT * FROM users WHERE email = ?";
    $user = getRecord($sql, 's', [$email]);
    
    if (!$user) {
        return ['success' => false, 'error' => 'User not found'];
    }
    
    if (!password_verify($password, $user['password_hash'])) {
        return ['success' => false, 'error' => 'Invalid password'];
    }
    
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['user_name'] = $user['full_name'];
    $_SESSION['user_role'] = $user['role'];
    
    // Update last login
    $sql = "UPDATE users SET last_login = NOW() WHERE id = ?";
    updateData($sql, 'i', [$user['id']]);
    
    return ['success' => true, 'user' => $user];
}

/**
 * Register user
 */
function register($data) {
    // Validate
    if (empty($data['email']) || empty($data['password']) || empty($data['full_name'])) {
        return ['success' => false, 'error' => 'All fields are required'];
    }
    
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        return ['success' => false, 'error' => 'Invalid email'];
    }
    
    if (strlen($data['password']) < 8) {
        return ['success' => false, 'error' => 'Password must be at least 8 characters'];
    }
    
    // Check if email exists
    $sql = "SELECT id FROM users WHERE email = ?";
    $existing = getRecord($sql, 's', [$data['email']]);
    
    if ($existing) {
        return ['success' => false, 'error' => 'Email already registered'];
    }
    
    // Create user
    $hash = password_hash($data['password'], PASSWORD_DEFAULT);
    
    $sql = "INSERT INTO users (username, email, password_hash, full_name, department, role) 
            VALUES (?, ?, ?, ?, ?, ?)";
    
    $username = explode('@', $data['email'])[0];
    $department = $data['department'] ?? null;
    $role = $data['role'] ?? 'employee';
    
    $id = insertData($sql, 'ssssss', [
        $username,
        $data['email'],
        $hash,
        $data['full_name'],
        $department,
        $role
    ]);
    
    if ($id) {
        return ['success' => true, 'user_id' => $id];
    } else {
        return ['success' => false, 'error' => 'Registration failed'];
    }
}

/**
 * Logout user
 */
function logout() {
    $_SESSION = array();
    session_destroy();
    return true;
}

/**
 * Require authentication
 */
function requireAuth() {
    if (!isLoggedIn()) {
        header('Location: /sentiment-ai-platform/login.html');
        exit;
    }
}

/**
 * Require role
 */
function requireRole($role) {
    requireAuth();
    
    if ($_SESSION['user_role'] !== $role && $_SESSION['user_role'] !== 'admin') {
        http_response_code(403);
        die('Access denied');
    }
}

/**
 * Change password
 */
function changePassword($userId, $oldPassword, $newPassword) {
    $sql = "SELECT password_hash FROM users WHERE id = ?";
    $user = getRecord($sql, 'i', [$userId]);
    
    if (!$user) {
        return ['success' => false, 'error' => 'User not found'];
    }
    
    if (!password_verify($oldPassword, $user['password_hash'])) {
        return ['success' => false, 'error' => 'Current password is incorrect'];
    }
    
    $hash = password_hash($newPassword, PASSWORD_DEFAULT);
    $sql = "UPDATE users SET password_hash = ? WHERE id = ?";
    $result = updateData($sql, 'si', [$hash, $userId]);
    
    if ($result) {
        return ['success' => true];
    } else {
        return ['success' => false, 'error' => 'Password change failed'];
    }
}

/**
 * Reset password
 */
function resetPassword($email) {
    $sql = "SELECT id FROM users WHERE email = ?";
    $user = getRecord($sql, 's', [$email]);
    
    if (!$user) {
        return ['success' => false, 'error' => 'Email not found'];
    }
    
    // Generate reset token
    $token = bin2hex(random_bytes(32));
    $expires = date('Y-m-d H:i:s', strtotime('+1 hour'));
    
    $sql = "INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)";
    insertData($sql, 'iss', [$user['id'], $token, $expires]);
    
    // Send reset email
    $resetLink = "http://localhost/sentiment-ai-platform/reset-password.html?token={$token}";
    $subject = "Password Reset Request";
    $message = "Click this link to reset your password: {$resetLink}";
    
    sendEmail($email, $subject, $message);
    
    return ['success' => true];
}

/**
 * Verify reset token
 */
function verifyResetToken($token) {
    $sql = "SELECT user_id FROM password_resets 
            WHERE token = ? AND expires_at > NOW() AND used = 0";
    
    $reset = getRecord($sql, 's', [$token]);
    
    if (!$reset) {
        return false;
    }
    
    return $reset['user_id'];
}

/**
 * Update password with token
 */
function updatePasswordWithToken($token, $newPassword) {
    $userId = verifyResetToken($token);
    
    if (!$userId) {
        return ['success' => false, 'error' => 'Invalid or expired token'];
    }
    
    $hash = password_hash($newPassword, PASSWORD_DEFAULT);
    $sql = "UPDATE users SET password_hash = ? WHERE id = ?";
    updateData($sql, 'si', [$hash, $userId]);
    
    // Mark token as used
    $sql = "UPDATE password_resets SET used = 1 WHERE token = ?";
    updateData($sql, 's', [$token]);
    
    return ['success' => true];
}
?>