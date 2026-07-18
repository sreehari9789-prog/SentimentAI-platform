<?php
/**
 * Logout Script
 */

session_start();

// Log activity if user was logged in
if (isset($_SESSION['user_id'])) {
    require_once 'php/config/database.php';
    
    $logSql = "INSERT INTO activity_logs (user_id, action, details, ip_address, user_agent) 
               VALUES (?, 'logout', 'User logged out', ?, ?)";
    insertData($logSql, 'iss', [
        $_SESSION['user_id'],
        $_SERVER['REMOTE_ADDR'] ?? null,
        $_SERVER['HTTP_USER_AGENT'] ?? null
    ]);
}

// Destroy session
$_SESSION = array();

if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}

session_destroy();

// Redirect to home page
header('Location: index.html');
exit;
?>