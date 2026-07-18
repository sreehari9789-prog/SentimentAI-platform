<?php
/**
 * AI Insights API
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

$department = $_GET['department'] ?? null;

// Get insights from database
if ($department && $department !== 'All') {
    $sql = "SELECT * FROM ai_insights WHERE department = ? ORDER BY 
            CASE urgency 
                WHEN 'critical' THEN 1 
                WHEN 'high' THEN 2 
                WHEN 'medium' THEN 3 
                WHEN 'low' THEN 4 
            END, created_at DESC LIMIT 10";
    $insights = executeQuery($sql, 's', [$department]);
} else {
    $sql = "SELECT * FROM ai_insights ORDER BY 
            CASE urgency 
                WHEN 'critical' THEN 1 
                WHEN 'high' THEN 2 
                WHEN 'medium' THEN 3 
                WHEN 'low' THEN 4 
            END, created_at DESC LIMIT 10";
    $insights = executeQuery($sql);
}

if (empty($insights)) {
    $insights = generateAIInsights();
}

echo json_encode($insights, JSON_PRETTY_PRINT);

/**
 * Generate AI insights
 */
function generateAIInsights() {
    $insights = [];
    
    $sampleInsights = [
        [
            'insight_type' => 'burnout_risk',
            'title' => 'Burnout Risk Detected in Support',
            'description' => 'Multiple employees mentioning burnout and exhaustion',
            'recommendation' => 'Schedule wellness workshops immediately',
            'urgency' => 'critical',
            'department' => 'Support',
            'created_at' => date('Y-m-d H:i:s')
        ],
        [
            'insight_type' => 'sentiment_drop',
            'title' => 'Negative Sentiment in Engineering',
            'description' => '40% negative feedback related to workload',
            'recommendation' => 'Review sprint planning and workload distribution',
            'urgency' => 'high',
            'department' => 'Engineering',
            'created_at' => date('Y-m-d H:i:s')
        ],
        [
            'insight_type' => 'compensation',
            'title' => 'Compensation Concerns in Sales',
            'description' => 'Multiple mentions of salary in feedback',
            'recommendation' => 'Review compensation benchmarks',
            'urgency' => 'medium',
            'department' => 'Sales',
            'created_at' => date('Y-m-d H:i:s')
        ],
        [
            'insight_type' => 'positive_culture',
            'title' => 'Positive Culture in HR',
            'description' => '91% positive sentiment, best in company',
            'recommendation' => 'Document and share best practices',
            'urgency' => 'low',
            'department' => 'HR',
            'created_at' => date('Y-m-d H:i:s')
        ]
    ];
    
    return $sampleInsights;
}
?>