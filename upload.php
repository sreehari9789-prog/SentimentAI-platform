<?php
/**
 * File Upload API
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$type = $_POST['type'] ?? '';
$file = $_FILES['file'] ?? null;

if (!$file || $file['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['error' => 'File upload failed']);
    exit;
}

// Validate file type
$allowedTypes = [
    'csv' => ['text/csv', 'application/csv', 'application/vnd.ms-excel'],
    'voice' => ['audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/mp4']
];

$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

if (!in_array($mimeType, $allowedTypes[$type] ?? [])) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid file type']);
    exit;
}

// Create upload directory if not exists
$uploadDir = "../../uploads/{$type}/";
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

// Generate unique filename
$extension = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = uniqid() . '_' . date('Ymd_His') . '.' . $extension;
$filepath = $uploadDir . $filename;

// Move uploaded file
if (!move_uploaded_file($file['tmp_name'], $filepath)) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to save file']);
    exit;
}

// Process based on type
if ($type === 'csv') {
    $result = processCSV($filepath);
} else {
    $result = ['file_path' => $filepath, 'message' => 'File uploaded successfully'];
}

echo json_encode([
    'success' => true,
    'type' => $type,
    'filename' => $filename,
    'filepath' => $filepath,
    'data' => $result
]);

/**
 * Process CSV file
 */
function processCSV($filepath) {
    $results = [
        'total' => 0,
        'success' => 0,
        'failed' => 0,
        'results' => []
    ];
    
    if (($handle = fopen($filepath, 'r')) !== false) {
        $headers = fgetcsv($handle);
        
        while (($row = fgetcsv($handle)) !== false) {
            $results['total']++;
            
            $data = array_combine($headers, $row);
            $text = $data['response_text'] ?? '';
            $department = $data['department'] ?? 'Unknown';
            $surveyType = $data['survey_type'] ?? 'general';
            
            if (empty($text)) {
                $results['failed']++;
                continue;
            }
            
            // Call analyze API
            $ch = curl_init('http://localhost/sentiment-ai-platform/php/api/analyze.php');
            curl_setopt($ch, CURLOPT_POST, 1);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
                'text' => $text,
                'department' => $department,
                'surveyType' => $surveyType,
                'isAnonymous' => true
            ]));
            curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            
            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);
            
            if ($httpCode === 200) {
                $results['success']++;
                $results['results'][] = json_decode($response, true);
            } else {
                $results['failed']++;
            }
        }
        
        fclose($handle);
    }
    
    return $results;
}
?>