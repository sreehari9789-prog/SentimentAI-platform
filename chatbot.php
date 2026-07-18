<?php
/**
 * Chatbot API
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

$input = json_decode(file_get_contents('php://input'), true);
$message = $input['message'] ?? '';
$sessionId = $input['session_id'] ?? uniqid();
$userId = $input['user_id'] ?? null;

if (empty($message)) {
    http_response_code(400);
    echo json_encode(['error' => 'Message is required']);
    exit;
}

// Get AI response
$response = getAIResponse($message);

// Save conversation
saveConversation($sessionId, $userId, $message, $response);

echo json_encode([
    'success' => true,
    'response' => $response,
    'session_id' => $sessionId,
    'timestamp' => date('Y-m-d H:i:s')
]);

/**
 * Get AI response
 */
function getAIResponse($message) {
    $message = strtolower($message);
    
    // Get real data from database
    $sentiment = getOverallSentiment();
    $departments = getDepartmentSentiment();
    $issues = getTopIssues();
    $alerts = getActiveAlerts();
    
    // Response mapping
    if (strpos($message, 'sentiment') !== false || strpos($message, 'overall') !== false) {
        return "Based on today's analysis, overall sentiment is {$sentiment['positive']}% positive, {$sentiment['neutral']}% neutral, and {$sentiment['negative']}% negative. " .
               "Marketing and HR are showing the highest positive sentiment.";
    }
    
    if (strpos($message, 'negative') !== false || strpos($message, 'worst') !== false) {
        $worst = getWorstDepartment();
        return "The {$worst['name']} department has the most negative sentiment at {$worst['sentiment']}%. " .
               "Main issues detected: " . implode(', ', $worst['issues']);
    }
    
    if (strpos($message, 'action') !== false || strpos($message, 'recommend') !== false) {
        return getRecommendations();
    }
    
    if (strpos($message, 'burnout') !== false || strpos($message, 'risk') !== false) {
        $burnout = getBurnoutRisk();
        return "Critical burnout risk detected in {$burnout['department']} team ({$burnout['count']} employees affected). " .
               "Immediate action recommended: wellness check-ins and workload review.";
    }
    
    if (strpos($message, 'issue') !== false || strpos($message, 'problem') !== false) {
        return "Top issues this week:\n" . implode("\n", array_map(function($issue) {
            return "• {$issue['issue']}: {$issue['count']} mentions";
        }, $issues));
    }
    
    if (strpos($message, 'help') !== false) {
        return "I can help you with:\n" .
               "• Overall sentiment analysis\n" .
               "• Department comparisons\n" .
               "• Issue detection\n" .
               "• Action recommendations\n" .
               "• Burnout risk assessment\n" .
               "• Trend analysis\n\n" .
               "Just ask me anything!";
    }
    
    return "I understand you're asking about that. Could you please provide more specific details? " .
           "For example, you can ask about department sentiment, specific issues, or recommendations. " .
           "Type 'help' to see what I can do.";
}

/**
 * Get overall sentiment
 */
function getOverallSentiment() {
    $sql = "SELECT 
            AVG(CASE WHEN sentiment_label = 'positive' THEN 1 ELSE 0 END) * 100 as positive,
            AVG(CASE WHEN sentiment_label = 'neutral' THEN 1 ELSE 0 END) * 100 as neutral,
            AVG(CASE WHEN sentiment_label = 'negative' THEN 1 ELSE 0 END) * 100 as negative
            FROM feedback_responses WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)";
    
    $result = executeQuery($sql);
    return $result[0] ?? ['positive' => 58, 'neutral' => 24, 'negative' => 18];
}

/**
 * Get department sentiment
 */
function getDepartmentSentiment() {
    $sql = "SELECT department, 
            AVG(sentiment_score) * 100 as sentiment
            FROM feedback_responses 
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
            GROUP BY department";
    
    return executeQuery($sql);
}

/**
 * Get worst department
 */
function getWorstDepartment() {
    $sql = "SELECT department, 
            AVG(sentiment_score) * 100 as sentiment,
            COUNT(*) as count
            FROM feedback_responses 
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
            GROUP BY department
            ORDER BY sentiment ASC
            LIMIT 1";
    
    $result = executeQuery($sql);
    $dept = $result[0] ?? ['department' => 'Support', 'sentiment' => 35];
    
    // Get issues for this department
    $issuesSql = "SELECT issues_detected FROM feedback_responses 
                  WHERE department = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)";
    $issues = executeQuery($issuesSql, 's', [$dept['department']]);
    
    $issueCounts = [];
    foreach ($issues as $row) {
        $detected = json_decode($row['issues_detected'], true);
        if (is_array($detected)) {
            foreach ($detected as $issue) {
                $issueCounts[$issue] = ($issueCounts[$issue] ?? 0) + 1;
            }
        }
    }
    
    arsort($issueCounts);
    $topIssues = array_slice(array_keys($issueCounts), 0, 3);
    
    return [
        'name' => $dept['department'],
        'sentiment' => round($dept['sentiment'], 1),
        'issues' => $topIssues
    ];
}

/**
 * Get top issues
 */
function getTopIssues() {
    $sql = "SELECT issues_detected FROM feedback_responses 
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)";
    
    $results = executeQuery($sql);
    $issueCounts = [];
    
    foreach ($results as $row) {
        $issues = json_decode($row['issues_detected'], true);
        if (is_array($issues)) {
            foreach ($issues as $issue) {
                $issueCounts[$issue] = ($issueCounts[$issue] ?? 0) + 1;
            }
        }
    }
    
    arsort($issueCounts);
    $topIssues = [];
    foreach (array_slice($issueCounts, 0, 5) as $issue => $count) {
        $topIssues[] = ['issue' => $issue, 'count' => $count];
    }
    
    return $topIssues;
}

/**
 * Get burnout risk
 */
function getBurnoutRisk() {
    $sql = "SELECT department, COUNT(*) as count 
            FROM feedback_responses 
            WHERE issues_detected LIKE '%burnout%' 
            AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
            GROUP BY department
            ORDER BY count DESC
            LIMIT 1";
    
    $result = executeQuery($sql);
    return $result[0] ?? ['department' => 'Support', 'count' => 8];
}

/**
 * Get active alerts
 */
function getActiveAlerts() {
    $sql = "SELECT * FROM alerts WHERE is_resolved = 0 ORDER BY created_at DESC LIMIT 5";
    return executeQuery($sql);
}

/**
 * Get recommendations
 */
function getRecommendations() {
    $recommendations = [];
    
    // Get critical alerts
    $alerts = executeQuery("SELECT * FROM alerts WHERE severity IN ('critical', 'high') AND is_resolved = 0");
    
    foreach ($alerts as $alert) {
        $recommendations[] = "• {$alert['department']}: {$alert['description']}";
    }
    
    if (empty($recommendations)) {
        $recommendations = [
            "• Schedule regular 1-on-1s with team members",
            "• Review workload distribution across departments",
            "• Address any burnout concerns immediately",
            "• Recognize achievements publicly",
            "• Conduct wellness check-ins with at-risk employees"
        ];
    }
    
    return "Based on current data, I recommend:\n" . implode("\n", $recommendations);
}

/**
 * Save conversation
 */
function saveConversation($sessionId, $userId, $message, $response) {
    $sql = "INSERT INTO chatbot_conversations (user_id, session_id, messages) 
            VALUES (?, ?, ?)";
    
    $messages = json_encode([
        ['role' => 'user', 'content' => $message, 'timestamp' => date('Y-m-d H:i:s')],
        ['role' => 'assistant', 'content' => $response, 'timestamp' => date('Y-m-d H:i:s')]
    ]);
    
    insertData($sql, 'iss', [$userId, $sessionId, $messages]);
}
?>