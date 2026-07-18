<?php
/**
 * Utility Functions
 */

/**
 * Sanitize input
 */
function sanitize($input) {
    return htmlspecialchars(strip_tags(trim($input)));
}

/**
 * Validate email
 */
function validateEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

/**
 * Generate random string
 */
function generateRandomString($length = 10) {
    return bin2hex(random_bytes($length / 2));
}

/**
 * Format date
 */
function formatDate($date, $format = 'Y-m-d H:i:s') {
    return date($format, strtotime($date));
}

/**
 * Get time ago
 */
function timeAgo($datetime) {
    $time = strtotime($datetime);
    $now = time();
    $diff = $now - $time;
    
    if ($diff < 60) {
        return $diff . ' seconds ago';
    } elseif ($diff < 3600) {
        return round($diff / 60) . ' minutes ago';
    } elseif ($diff < 86400) {
        return round($diff / 3600) . ' hours ago';
    } elseif ($diff < 2592000) {
        return round($diff / 86400) . ' days ago';
    } else {
        return date('M j, Y', $time);
    }
}

/**
 * Truncate text
 */
function truncateText($text, $length = 100) {
    if (strlen($text) <= $length) {
        return $text;
    }
    return substr($text, 0, $length) . '...';
}

/**
 * Get sentiment color
 */
function getSentimentColor($sentiment) {
    switch ($sentiment) {
        case 'positive':
            return '#10b981';
        case 'negative':
            return '#ef4444';
        case 'neutral':
            return '#f59e0b';
        default:
            return '#6366f1';
    }
}

/**
 * Get severity badge
 */
function getSeverityBadge($severity) {
    $colors = [
        'critical' => 'danger',
        'high' => 'warning',
        'medium' => 'info',
        'low' => 'success'
    ];
    
    $color = $colors[$severity] ?? 'secondary';
    return "<span class='badge badge-{$color}'>{$severity}</span>";
}

/**
 * Calculate percentage
 */
function calculatePercentage($value, $total) {
    if ($total == 0) return 0;
    return round(($value / $total) * 100, 2);
}

/**
 * Format file size
 */
function formatFileSize($bytes) {
    $units = ['B', 'KB', 'MB', 'GB'];
    $i = 0;
    while ($bytes >= 1024 && $i < count($units) - 1) {
        $bytes /= 1024;
        $i++;
    }
    return round($bytes, 2) . ' ' . $units[$i];
}

/**
 * Send email
 */
function sendEmail($to, $subject, $message, $from = 'noreply@sentimentai.com') {
    $headers = "From: {$from}\r\n";
    $headers .= "Reply-To: {$from}\r\n";
    $headers .= "MIME-Version: 1.0\r\n";
    $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
    
    return mail($to, $subject, $message, $headers);
}

/**
 * Log activity
 */
function logActivity($userId, $action, $details = null) {
    $sql = "INSERT INTO activity_logs (user_id, action, details, ip_address, user_agent) 
            VALUES (?, ?, ?, ?, ?)";
    
    $ip = $_SERVER['REMOTE_ADDR'] ?? null;
    $agent = $_SERVER['HTTP_USER_AGENT'] ?? null;
    
    insertData($sql, 'issss', [$userId, $action, $details, $ip, $agent]);
}

/**
 * Check if user has permission
 */
function hasPermission($userId, $permission) {
    $sql = "SELECT r.permissions FROM users u 
            JOIN roles r ON u.role = r.name 
            WHERE u.id = ?";
    
    $result = getRecord($sql, 'i', [$userId]);
    
    if (!$result) return false;
    
    $permissions = json_decode($result['permissions'], true);
    return in_array($permission, $permissions);
}

/**
 * Generate CSV
 */
function generateCSV($data, $filename = 'export.csv') {
    header('Content-Type: text/csv');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    
    $output = fopen('php://output', 'w');
    
    if (!empty($data)) {
        fputcsv($output, array_keys($data[0]));
        foreach ($data as $row) {
            fputcsv($output, $row);
        }
    }
    
    fclose($output);
    exit;
}

/**
 * Generate JSON
 */
function generateJSON($data, $filename = 'export.json') {
    header('Content-Type: application/json');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    
    echo json_encode($data, JSON_PRETTY_PRINT);
    exit;
}
?>