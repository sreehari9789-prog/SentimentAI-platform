-- AI Sentiment Intelligence Platform Database Schema
-- Complete corrected version

-- Drop database if exists and create fresh
DROP DATABASE IF EXISTS sentiment_ai_platform;
CREATE DATABASE sentiment_ai_platform;
USE sentiment_ai_platform;

-- ========================================
-- Users table
-- ========================================
DROP TABLE IF EXISTS users;
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    department VARCHAR(100),
    role ENUM('admin', 'hr_manager', 'department_manager', 'employee') DEFAULT 'employee',
    avatar_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX idx_email (email),
    INDEX idx_department (department)
);

-- ========================================
-- Departments table
-- ========================================
DROP TABLE IF EXISTS departments;
CREATE TABLE departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    manager_id INT,
    employee_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_name (name)
);

-- ========================================
-- Feedback responses table
-- ========================================
DROP TABLE IF EXISTS feedback_responses;
CREATE TABLE feedback_responses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    response_text TEXT NOT NULL,
    sentiment_score FLOAT,
    sentiment_label ENUM('positive', 'neutral', 'negative'),
    confidence FLOAT,
    emotions JSON,
    issues_detected JSON,
    department VARCHAR(100),
    manager_name VARCHAR(100),
    survey_type VARCHAR(50),
    is_anonymous BOOLEAN DEFAULT TRUE,
    voice_file_path VARCHAR(255),
    analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    user_agent TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_department (department),
    INDEX idx_sentiment (sentiment_label),
    INDEX idx_created (analyzed_at)
);

-- ========================================
-- Surveys table (FIXED: Added space in INDEX)
-- ========================================
DROP TABLE IF EXISTS surveys;
CREATE TABLE surveys (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    department VARCHAR(100),
    survey_type VARCHAR(50),
    questions JSON,
    created_by INT,
    is_active BOOLEAN DEFAULT TRUE,
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_department (department),
    INDEX idx_active (is_active)  -- Fixed: Added space between INDEX and idx_active
);

-- ========================================
-- Survey responses table
-- ========================================
DROP TABLE IF EXISTS survey_responses;
CREATE TABLE survey_responses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    survey_id INT,
    user_id INT,
    answers JSON,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (survey_id) REFERENCES surveys(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_survey (survey_id)
);

-- ========================================
-- Alerts table
-- ========================================
DROP TABLE IF EXISTS alerts;
CREATE TABLE alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type VARCHAR(50),
    severity ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    title VARCHAR(255),
    description TEXT,
    department VARCHAR(100),
    affected_count INT DEFAULT 1,
    metadata JSON,
    is_resolved BOOLEAN DEFAULT FALSE,
    resolved_by INT,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_severity (severity),
    INDEX idx_resolved (is_resolved),  -- Fixed: Changed from idx_idx_resolved
    INDEX idx_created (created_at)
);

-- ========================================
-- AI Insights table
-- ========================================
DROP TABLE IF EXISTS ai_insights;
CREATE TABLE ai_insights (
    id INT AUTO_INCREMENT PRIMARY KEY,
    insight_type VARCHAR(50),
    title VARCHAR(255),
    description TEXT,
    recommendation TEXT,
    urgency ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    department VARCHAR(100),
    metric_before FLOAT,
    metric_after FLOAT,
    is_implemented BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_department (department),
    INDEX idx_urgency (urgency)
);

-- ========================================
-- Sentiment trends table
-- ========================================
DROP TABLE IF EXISTS sentiment_trends;
CREATE TABLE sentiment_trends (
    id INT AUTO_INCREMENT PRIMARY KEY,
    department VARCHAR(100),
    date DATE,
    positive_count INT DEFAULT 0,
    neutral_count INT DEFAULT 0,
    negative_count INT DEFAULT 0,
    avg_sentiment FLOAT,
    response_count INT DEFAULT 0,
    UNIQUE KEY unique_dept_date (department, date)
);

-- ========================================
-- Chatbot conversations table
-- ========================================
DROP TABLE IF EXISTS chatbot_conversations;
CREATE TABLE chatbot_conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    session_id VARCHAR(100),
    messages JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_session (session_id)
);

-- ========================================
-- Benchmarks table
-- ========================================
DROP TABLE IF EXISTS benchmarks;
CREATE TABLE benchmarks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    department VARCHAR(100),
    industry_avg_sentiment FLOAT,
    company_sentiment FLOAT,
    industry_avg_engagement FLOAT,
    company_engagement FLOAT,
    benchmark_date DATE,
    INDEX idx_department (department)
);

-- ========================================
-- Activity logs table
-- ========================================
DROP TABLE IF EXISTS activity_logs;
CREATE TABLE activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100),
    details TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_created (created_at)  -- Fixed: Changed from idx_idx_created
);

-- ========================================
-- Password resets table
-- ========================================
DROP TABLE IF EXISTS password_resets;
CREATE TABLE password_resets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(100) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token (token)
);

-- ========================================
-- Dashboard summary view
-- ========================================
DROP VIEW IF EXISTS dashboard_summary;
CREATE VIEW dashboard_summary AS
SELECT 
    (SELECT COUNT(*) FROM feedback_responses) as total_responses,
    (SELECT COUNT(*) FROM users) as total_users,
    (SELECT AVG(sentiment_score) * 100 FROM feedback_responses) as avg_sentiment,
    (SELECT COUNT(*) FROM alerts WHERE is_resolved = 0) as active_alerts,
    (SELECT COUNT(*) FROM feedback_responses WHERE DATE(analyzed_at) = CURDATE()) as today_responses,
    (SELECT COUNT(*) FROM feedback_responses WHERE sentiment_label = 'positive') as positive_count,
    (SELECT COUNT(*) FROM feedback_responses WHERE sentiment_label = 'neutral') as neutral_count,
    (SELECT COUNT(*) FROM feedback_responses WHERE sentiment_label = 'negative') as negative_count;

-- ========================================
-- Insert Sample Data
-- ========================================

-- Insert users (using bcrypt hash for 'password123' - you can change this)
INSERT INTO users (username, email, password_hash, full_name, department, role) VALUES
('admin', 'admin@company.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'System Admin', 'IT', 'admin'),
('hr_jane', 'jane.hr@company.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jane Smith', 'HR', 'hr_manager'),
('mgr_john', 'john.eng@company.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John Doe', 'Engineering', 'department_manager'),
('emp_sarah', 'sarah@company.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Sarah Johnson', 'Marketing', 'employee');

-- Insert departments
INSERT INTO departments (name, manager_id, employee_count) VALUES
('Engineering', 3, 45),
('Sales', NULL, 32),
('Marketing', NULL, 28),
('HR', 2, 15),
('Support', NULL, 25);

-- Insert sample feedback responses
INSERT INTO feedback_responses (user_id, response_text, sentiment_score, sentiment_label, confidence, emotions, issues_detected, department, manager_name) VALUES
(4, 'I absolutely love the new flexible work policy! My productivity has increased significantly.', 0.95, 'positive', 0.98, '["happiness","gratitude"]', '[]', 'Marketing', 'Sarah Johnson'),
(NULL, 'The workload is overwhelming lately. Working until 10 PM every day is burning me out.', 0.15, 'negative', 0.94, '["stress","frustration"]', '["workload","burnout"]', 'Engineering', 'John Doe'),
(3, 'Salary is below market rate, considering other opportunities.', 0.35, 'negative', 0.89, '["frustration","disappointment"]', '["compensation"]', 'Engineering', 'John Doe'),
(NULL, 'Great team culture but need more growth opportunities.', 0.65, 'neutral', 0.76, '["hope","uncertainty"]', '["career_growth"]', 'Sales', 'Mike Wilson'),
(2, 'Management is very supportive and understanding of personal needs.', 0.92, 'positive', 0.95, '["appreciation","trust"]', '[]', 'HR', 'Jane Smith'),
(NULL, 'The new project management tools are great but training was insufficient.', 0.70, 'positive', 0.82, '["frustration","hope"]', '["training"]', 'Engineering', 'John Doe'),
(4, 'Work-life balance has improved with flexible hours.', 0.88, 'positive', 0.91, '["happiness","gratitude"]', '[]', 'Marketing', 'Sarah Johnson'),
(NULL, 'Feeling burned out from constant overtime. Need more team support.', 0.20, 'negative', 0.93, '["stress","exhaustion"]', '["burnout","workload"]', 'Support', 'Tom Brown');

-- Insert alerts
INSERT INTO alerts (type, severity, title, description, department, affected_count) VALUES
('burnout_risk', 'critical', 'Critical Burnout Risk Detected', 'Multiple employees in Support team showing signs of severe burnout with 40% negative sentiment increase', 'Support', 8),
('sentiment_drop', 'high', 'Sharp Sentiment Decline', 'Engineering sentiment dropped 25% in 48 hours, primarily related to workload', 'Engineering', 12),
('issue_trend', 'medium', 'Compensation Concerns Rising', 'Sales team showing increased mentions of compensation in feedback', 'Sales', 5),
('positive_trend', 'low', 'Positive Culture Boost', 'HR department showing 15% increase in positive sentiment', 'HR', 0);

-- Insert AI insights
INSERT INTO ai_insights (insight_type, title, description, recommendation, urgency, department) VALUES
('burnout_prevention', 'Support Team Showing Critical Burnout Signs', 'Team members consistently mention exhaustion, long hours, and stress. 60% of feedback contains burnout indicators.', 'Implement mandatory wellness days, hire additional staff, review workload distribution', 'critical', 'Support'),
('retention_risk', 'Key Engineers Considering Exit', 'Multiple senior engineers mentioning compensation and growth concerns in anonymous feedback.', 'Schedule skip-level meetings, review compensation packages, discuss career paths', 'high', 'Engineering'),
('management_improvement', 'Sales Team Frustrated with Management', 'Feedback indicates lack of support from management and unclear expectations.', 'Provide management training, establish regular 1:1s, clarify OKRs', 'high', 'Sales'),
('engagement_boost', 'Marketing Team Highly Engaged', 'Team shows strong positive sentiment and appreciation for company culture.', 'Document best practices and share with other departments', 'low', 'Marketing');

-- Insert benchmarks
INSERT INTO benchmarks (department, industry_avg_sentiment, company_sentiment, industry_avg_engagement, company_engagement, benchmark_date) VALUES
('Engineering', 0.72, 0.58, 0.70, 0.52, CURDATE()),
('Sales', 0.68, 0.62, 0.65, 0.58, CURDATE()),
('Marketing', 0.70, 0.78, 0.68, 0.75, CURDATE()),
('HR', 0.75, 0.82, 0.72, 0.80, CURDATE()),
('Support', 0.65, 0.42, 0.62, 0.38, CURDATE());

-- Insert sample surveys
INSERT INTO surveys (title, description, department, survey_type, questions, created_by, is_active, start_date, end_date) VALUES
('Q4 Employee Engagement Survey', 'Annual engagement survey for all employees', 'All', 'engagement', '["How engaged do you feel?", "Do you have clear goals?", "Do you receive feedback?"]', 2, TRUE, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY)),
('Wellness Check Q1', 'Quarterly wellness assessment', 'All', 'wellness', '["How is your work-life balance?", "Do you feel burned out?", "Do you have support?"]', 2, TRUE, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY));

-- Insert survey responses
INSERT INTO survey_responses (survey_id, user_id, answers) VALUES
(1, 4, '{"q1":"Very engaged","q2":"Yes","q3":"Sometimes"}'),
(1, 3, '{"q1":"Neutral","q2":"No","q3":"Rarely"}');

-- Insert chatbot conversations
INSERT INTO chatbot_conversations (user_id, session_id, messages) VALUES
(3, 'session_123', '[{"role":"user","content":"What is the sentiment in Engineering?"},{"role":"assistant","content":"Engineering sentiment is currently 68%"}]');

-- Insert sentiment trends
INSERT INTO sentiment_trends (department, date, positive_count, neutral_count, negative_count, avg_sentiment, response_count) VALUES
('Engineering', CURDATE(), 25, 10, 15, 0.58, 50),
('Marketing', CURDATE(), 35, 5, 5, 0.78, 45),
('Sales', CURDATE(), 20, 15, 20, 0.45, 55),
('HR', CURDATE(), 40, 5, 5, 0.82, 50),
('Support', CURDATE(), 15, 10, 30, 0.35, 55);

-- Insert activity logs
INSERT INTO activity_logs (user_id, action, details, ip_address, user_agent) VALUES
(1, 'login', 'User logged in', '127.0.0.1', 'Mozilla/5.0'),
(2, 'view_dashboard', 'Viewed analytics dashboard', '127.0.0.1', 'Mozilla/5.0');

-- Insert password reset (example - token would normally be generated when needed)
INSERT INTO password_resets (user_id, token, expires_at) VALUES
(4, 'sample_reset_token_123', DATE_ADD(NOW(), INTERVAL 1 HOUR));

-- Final verification query
SELECT 'Database setup complete!' as Status;
SELECT COUNT(*) as Total_Tables FROM information_schema.tables WHERE table_schema = 'sentiment_ai_platform';