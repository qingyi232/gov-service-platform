<?php
session_start();
require_once '../config/database.php';

try {
    $pdo = getDBConnection();
    $user_id = $_SESSION['user_id'] ?? null;
    
    if (!$user_id) {
        jsonResponse(true, ['feedbacks' => []]);
        exit;
    }

    $keyword = $_GET['keyword'] ?? '';

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS feedbacks (
            id INT PRIMARY KEY AUTO_INCREMENT,
            user_id INT,
            contact_name VARCHAR(50) NOT NULL,
            contact_phone VARCHAR(20) NOT NULL,
            feedback_type ENUM('complaint', 'suggestion', 'consultation', 'praise') DEFAULT 'suggestion',
            content TEXT NOT NULL,
            status ENUM('pending', 'processing', 'completed') DEFAULT 'pending',
            reply TEXT,
            staff_id INT COMMENT '处理人员ID',
            reply_time TIMESTAMP NULL COMMENT '回复时间',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_user (user_id),
            INDEX idx_status (status)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户反馈表'
    ");

    if ($keyword) {
        $stmt = $pdo->prepare("
            SELECT 
                id, feedback_type, content, status, reply, created_at,
                CASE feedback_type
                    WHEN 'complaint' THEN '投诉'
                    WHEN 'suggestion' THEN '建议'
                    WHEN 'consultation' THEN '咨询'
                    WHEN 'praise' THEN '评价'
                END as type_text,
                CASE status
                    WHEN 'pending' THEN '待处理'
                    WHEN 'processing' THEN '处理中'
                    WHEN 'completed' THEN '已回复'
                END as status_text
            FROM feedbacks 
            WHERE user_id = ? AND content LIKE ?
            ORDER BY created_at DESC
        ");
        $stmt->execute([$user_id, '%' . $keyword . '%']);
    } else {
        $stmt = $pdo->prepare("
            SELECT 
                id, feedback_type, content, status, reply, created_at,
                CASE feedback_type
                    WHEN 'complaint' THEN '投诉'
                    WHEN 'suggestion' THEN '建议'
                    WHEN 'consultation' THEN '咨询'
                    WHEN 'praise' THEN '评价'
                END as type_text,
                CASE status
                    WHEN 'pending' THEN '待处理'
                    WHEN 'processing' THEN '处理中'
                    WHEN 'completed' THEN '已回复'
                END as status_text
            FROM feedbacks 
            WHERE user_id = ? 
            ORDER BY created_at DESC
        ");
        $stmt->execute([$user_id]);
    }
    
    $feedbacks = $stmt->fetchAll();
    jsonResponse(true, ['feedbacks' => $feedbacks]);
} catch (Exception $e) {
    jsonResponse(true, ['feedbacks' => []]);
}
?>
