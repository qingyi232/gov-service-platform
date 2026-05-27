<?php
session_start();
require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user_id = $_SESSION['user_id'] ?? null;
    $contact_name = $_POST['contact_name'] ?? '';
    $contact_phone = $_POST['contact_phone'] ?? '';
    $feedback_type = $_POST['feedback_type'] ?? 'suggestion';
    $content = $_POST['content'] ?? '';
    
    if (empty($contact_name) || empty($contact_phone) || empty($content)) {
        jsonResponse(false, [], '请填写完整信息');
    }
    
    try {
        $pdo = getDBConnection();
        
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
        
        $stmt = $pdo->prepare("
            INSERT INTO feedbacks 
            (user_id, contact_name, contact_phone, feedback_type, content, status) 
            VALUES (?, ?, ?, ?, ?, 'pending')
        ");
        
        $stmt->execute([
            $user_id,
            $contact_name,
            $contact_phone,
            $feedback_type,
            $content
        ]);
        
        jsonResponse(true, ['id' => $pdo->lastInsertId()], '反馈提交成功，我们会尽快处理');
    } catch (Exception $e) {
        jsonResponse(false, [], '提交失败：' . $e->getMessage());
    }
} else {
    jsonResponse(false, [], '请求方法错误');
}
?>
