<?php
/**
 * Session Management
 */

// Start session if not already started
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

/**
 * Check if user is logged in
 */
function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

/**
 * Get current user ID
 */
function getCurrentUserId() {
    return $_SESSION['user_id'] ?? null;
}

/**
 * Get current user role
 */
function getCurrentUserRole() {
    return $_SESSION['role'] ?? null;
}

/**
 * Get current username
 */
function getCurrentUsername() {
    return $_SESSION['username'] ?? null;
}

/**
 * Require authentication
 */
function requireAuth() {
    if (!isLoggedIn()) {
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'error' => 'Authentication required']);
        exit;
    }
}

/**
 * Require specific role
 */
function requireRole($requiredRole) {
    requireAuth();
    
    $userRole = getCurrentUserRole();
    $allowedRoles = is_array($requiredRole) ? $requiredRole : [$requiredRole];
    
    if (!in_array($userRole, $allowedRoles) && $userRole !== 'admin') {
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'error' => 'Insufficient permissions']);
        exit;
    }
}

/**
 * Get user data from session
 */
function getUserData() {
    if (!isLoggedIn()) {
        return null;
    }
    
    require_once 'database.php';
    
    $sql = "SELECT id, username, email, full_name, department, role, avatar_url, last_login 
            FROM users WHERE id = ?";
    $user = getRecord($sql, 'i', [$_SESSION['user_id']]);
    
    return $user;
}

/**
 * Refresh session data
 */
function refreshSession() {
    if (isLoggedIn()) {
        $user = getUserData();
        if ($user) {
            $_SESSION['username'] = $user['username'];
            $_SESSION['role'] = $user['role'];
        }
    }
}
?>