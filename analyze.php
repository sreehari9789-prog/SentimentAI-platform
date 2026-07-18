<?php
/**
 * AI Sentiment Analysis API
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
$text = $input['text'] ?? '';
$department = $input['department'] ?? 'Unknown';
$surveyType = $input['surveyType'] ?? 'general';
$isAnonymous = $input['isAnonymous'] ?? true;

if (empty($text)) {
    http_response_code(400);
    echo json_encode(['error' => 'Text is required']);
    exit;
}

/**
 * Analyze sentiment
 */
function analyzeSentiment($text) {
    $text = strtolower($text);
    
    // Keywords
    $positiveKeywords = [
        'love', 'great', 'excellent', 'amazing', 'awesome', 'fantastic',
        'good', 'happy', 'satisfied', 'appreciate', 'grateful', 'thank',
        'best', 'wonderful', 'perfect', 'outstanding', 'superb',
        'like', 'enjoy', 'pleased', 'glad', 'fortunate', 'blessed'
    ];
    
    $negativeKeywords = [
        'hate', 'terrible', 'awful', 'horrible', 'worst', 'bad',
        'poor', 'sad', 'angry', 'frustrated', 'disappointed', 'upset',
        'stress', 'burnout', 'exhausted', 'overwhelmed', 'tired',
        'unfair', 'unhappy', 'dissatisfied', 'dislike', 'annoyed'
    ];
    
    $emotions = [
        'happiness' => ['happy', 'joy', 'excited', 'delighted', 'pleased', 'glad'],
        'sadness' => ['sad', 'unhappy', 'depressed', 'down', 'miserable'],
        'anger' => ['angry', 'mad', 'furious', 'irritated', 'annoyed'],
        'frustration' => ['frustrated', 'stuck', 'blocked', 'hindered'],
        'stress' => ['stress', 'anxious', 'worried', 'nervous', 'overwhelmed'],
        'gratitude' => ['grateful', 'thankful', 'appreciative', 'thank'],
        'trust' => ['trust', 'confidence', 'reliable', 'dependable'],
        'fear' => ['fear', 'scared', 'terrified', 'worried']
    ];
    
    $issues = [
        'workload' => ['workload', 'overworked', 'too much work', 'busy', 'hectic', 'overtime'],
        'compensation' => ['salary', 'pay', 'compensation', 'wage', 'income', 'bonus', 'raise'],
        'management' => ['manager', 'management', 'boss', 'supervisor', 'leadership'],
        'career_growth' => ['growth', 'promotion', 'career', 'advancement', 'opportunity'],
        'work_life_balance' => ['balance', 'work-life', 'personal life', 'family', 'time off'],
        'burnout' => ['burnout', 'exhausted', 'tired', 'fatigue', 'drain'],
        'culture' => ['culture', 'environment', 'atmosphere', 'vibe', 'morale'],
        'communication' => ['communication', 'feedback', 'listen', 'hear', 'talk']
    ];
    
    // Count occurrences
    $positiveCount = 0;
    $negativeCount = 0;
    
    foreach ($positiveKeywords as $keyword) {
        $positiveCount += substr_count($text, $keyword);
    }
    
    foreach ($negativeKeywords as $keyword) {
        $negativeCount += substr_count($text, $keyword);
    }
    
    // Calculate score
    $totalKeywords = $positiveCount + $negativeCount;
    if ($totalKeywords == 0) {
        $score = 0.5;
    } else {
        $score = $positiveCount / $totalKeywords;
    }
    
    // Determine label
    if ($score >= 0.6) {
        $label = 'positive';
    } elseif ($score <= 0.4) {
        $label = 'negative';
    } else {
        $label = 'neutral';
    }
    
    // Calculate confidence
    $wordCount = str_word_count($text);
    $confidence = min(0.95, ($totalKeywords / max(5, $wordCount)) * 0.8 + 0.2);
    
    // Detect emotions
    $detectedEmotions = [];
    foreach ($emotions as $emotion => $keywords) {
        foreach ($keywords as $keyword) {
            if (strpos($text, $keyword) !== false) {
                $detectedEmotions[] = $emotion;
                break;
            }
        }
    }
    $detectedEmotions = array_slice(array_unique($detectedEmotions), 0, 3);
    
    // Detect issues
    $detectedIssues = [];
    foreach ($issues as $issue => $keywords) {
        foreach ($keywords as $keyword) {
            if (strpos($text, $keyword) !== false) {
                $detectedIssues[] = $issue;
                break;
            }
        }
    }
    $detectedIssues = array_slice(array_unique($detectedIssues), 0, 3);
    
    // Generate recommendations
    $recommendations = generateRecommendations($detectedIssues, $label);
    
    return [
        'score' => round($score * 100, 2),
        'label' => $label,
        'confidence' => round($confidence * 100, 2),
        'emotions' => $detectedEmotions,
        'issues' => $detectedIssues,
        'recommendations' => $recommendations,
        'positive_keywords' => $positiveCount,
        'negative_keywords' => $negativeCount
    ];
}

/**
 * Generate recommendations
 */
function generateRecommendations($issues, $sentiment) {
    $recommendations = [];
    
    $recommendationMap = [
        'workload' => 'Schedule a 1-on-1 to discuss workload distribution',
        'compensation' => 'Review salary benchmarks for the role',
        'management' => 'Provide additional management training',
        'career_growth' => 'Create individual development plan',
        'work_life_balance' => 'Implement flexible working hours',
        'burnout' => 'Schedule wellness check-in immediately',
        'culture' => 'Organize team-building activities',
        'communication' => 'Establish regular team meetings'
    ];
    
    foreach ($issues as $issue) {
        if (isset($recommendationMap[$issue])) {
            $recommendations[] = $recommendationMap[$issue];
        }
    }
    
    if ($sentiment === 'negative' && empty($recommendations)) {
        $recommendations[] = 'Schedule a general check-in to understand concerns';
    } elseif ($sentiment === 'positive' && empty($recommendations)) {
        $recommendations[] = 'Acknowledge and reinforce positive feedback';
    }
    
    return array_slice($recommendations, 0, 3);
}

/**
 * Save analysis
 */
function saveAnalysis($text, $result, $department, $surveyType, $isAnonymous) {
    $emotionsJson = json_encode($result['emotions']);
    $issuesJson = json_encode($result['issues']);
    $recommendationsJson = json_encode($result['recommendations']);
    
    $sql = "INSERT INTO feedback_responses 
            (response_text, sentiment_score, sentiment_label, confidence, emotions, issues_detected, department, survey_type, is_anonymous) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
    
    $types = "sssssssss";
    $params = [
        $text,
        $result['score'] / 100,
        $result['label'],
        $result['confidence'] / 100,
        $emotionsJson,
        $issuesJson,
        $department,
        $surveyType,
        $isAnonymous ? 1 : 0
    ];
    
    return insertData($sql, $types, $params);
}

// Perform analysis
$result = analyzeSentiment($text);
$saved = saveAnalysis($text, $result, $department, $surveyType, $isAnonymous);

// Check for critical issues
if (in_array('burnout', $result['issues']) || $result['score'] < 30) {
    $alertSql = "INSERT INTO alerts (type, severity, title, description, department) 
                 VALUES (?, ?, ?, ?, ?)";
    
    $alertTypes = "sssss";
    $alertParams = [
        'critical_issue',
        'high',
        'Critical Issue Detected',
        "Critical concerns detected: " . implode(', ', $result['issues']),
        $department
    ];
    
    insertData($alertSql, $alertTypes, $alertParams);
}

$response = [
    'success' => true,
    'analysis' => $result,
    'saved' => $saved > 0,
    'timestamp' => date('Y-m-d H:i:s')
];

echo json_encode($response, JSON_PRETTY_PRINT);
?>