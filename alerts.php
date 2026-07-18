<?php
/**
 * Alerts API
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        getAlerts();
        break;
    case 'POST':
        createAlert();
        break;
    case 'PUT':
        resolveAlert();
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

/**
 * Get alerts
 */
function getAlerts() {
    $resolved = $_GET['resolved'] ?? 'false';
    $department = $_GET['department'] ?? null;
    
    $sql = "SELECT * FROM alerts WHERE is_resolved = ?";
    $params = [$resolved === 'true' ? 1 : 0];
    $types = "i";
    
    if ($department) {
        $sql .= " AND department = ?";
        $params[] = $department;
        $types .= "s";
    }
    
    $sql .= " ORDER BY 
        CASE severity 
            WHEN 'critical' THEN 1 
            WHEN 'high' THEN 2 
            WHEN 'medium' THEN 3 
            WHEN 'low' THEN 4 
        END, created_at DESC";
    
    $alerts = executeQuery($sql, $types, $params);
    
    echo json_encode($alerts);
}

/**
 * Create alert
 */
function createAlert() {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $sql = "INSERT INTO alerts (type, severity, title, description, department, affected_count, metadata) 
            VALUES (?, ?, ?, ?, ?, ?, ?)";
    
    $metadata = isset($input['metadata']) ? json_encode($input['metadata']) : null;
    
    $types = "sssssis";
    $params = [
        $input['type'] ?? 'general',
        $input['severity'] ?? 'medium',
        $input['title'],
        $input['description'],
        $input['department'] ?? null,
        $input['affected_count'] ?? 1,
        $metadata
    ];
    
    $result = insertData($sql, $types, $params);
    
    if ($result) {
        echo json_encode(['success' => true, 'id' => $result]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to create alert']);
    }
}

/**
 * Resolve alert
 */
function resolveAlert() {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? null;
    
    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Alert ID required']);
        return;
    }
    
    $sql = "UPDATE alerts SET is_resolved = 1, resolved_at = NOW() WHERE id = ?";
    $result = updateData($sql, 'i', [$id]);
    
    if ($result !== false) {
        echo json_encode(['success' => true]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to resolve alert']);
    }
}
?>