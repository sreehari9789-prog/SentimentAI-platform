<?php
/**
 * Database Configuration
 */

// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'sentiment_ai_platform');

/**
 * Get database connection
 */
function getConnection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    
    if ($conn->connect_error) {
        die(json_encode(['error' => 'Connection failed: ' . $conn->connect_error]));
    }
    
    $conn->set_charset('utf8mb4');
    return $conn;
}

/**
 * Execute query
 */
function executeQuery($sql, $types = '', $params = []) {
    $conn = getConnection();
    $stmt = $conn->prepare($sql);
    
    if (!$stmt) {
        return ['error' => $conn->error];
    }
    
    if (!empty($types) && !empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    $data = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
    }
    
    $stmt->close();
    $conn->close();
    
    return $data;
}

/**
 * Insert data
 */
function insertData($sql, $types, $params) {
    $conn = getConnection();
    $stmt = $conn->prepare($sql);
    
    if (!$stmt) {
        return ['error' => $conn->error];
    }
    
    $stmt->bind_param($types, ...$params);
    $success = $stmt->execute();
    $insertedId = $stmt->insert_id;
    
    $stmt->close();
    $conn->close();
    
    return $success ? $insertedId : false;
}

/**
 * Update data
 */
function updateData($sql, $types, $params) {
    $conn = getConnection();
    $stmt = $conn->prepare($sql);
    
    if (!$stmt) {
        return false;
    }
    
    $stmt->bind_param($types, ...$params);
    $success = $stmt->execute();
    $affectedRows = $stmt->affected_rows;
    
    $stmt->close();
    $conn->close();
    
    return $success ? $affectedRows : false;
}

/**
 * Delete data
 */
function deleteData($sql, $types, $params) {
    return updateData($sql, $types, $params);
}

/**
 * Get single record
 */
function getRecord($sql, $types = '', $params = []) {
    $data = executeQuery($sql, $types, $params);
    return !empty($data) ? $data[0] : null;
}

/**
 * Escape string
 */
function escapeString($str) {
    $conn = getConnection();
    $escaped = $conn->real_escape_string($str);
    $conn->close();
    return $escaped;
}

/**
 * Begin transaction
 */
function beginTransaction() {
    $conn = getConnection();
    $conn->begin_transaction();
    return $conn;
}

/**
 * Commit transaction
 */
function commitTransaction($conn) {
    $conn->commit();
    $conn->close();
}

/**
 * Rollback transaction
 */
function rollbackTransaction($conn) {
    $conn->rollback();
    $conn->close();
}
?>