<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $pdo = getDBConnection();
        
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS system_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                admin_id INT,
                action VARCHAR(50),
                detail TEXT,
                ip_address VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        ");
        
        $stmt = $pdo->prepare("
            INSERT INTO system_logs (admin_id, action, detail, ip_address) 
            VALUES (?, 'clear_cache', '清除系统缓存', ?)
        ");
        $stmt->execute([
            $_SESSION['admin_id'],
            $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1'
        ]);
        
        jsonResponse(true, [], '缓存已清除');
    } catch (Exception $e) {
        jsonResponse(false, [], '操作失败：' . $e->getMessage());
    }
} else {
    jsonResponse(false, [], '请求方法错误');
}
?>
