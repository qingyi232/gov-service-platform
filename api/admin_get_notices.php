<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

try {
    $pdo = getDBConnection();
    
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS notices (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            content TEXT NOT NULL,
            status TINYINT DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");
    
    $stmt = $pdo->query("SELECT id, title, content, status, created_at FROM notices ORDER BY created_at DESC");
    $notices = $stmt->fetchAll();
    
    jsonResponse(true, ['notices' => $notices]);
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败：' . $e->getMessage());
}
?>
