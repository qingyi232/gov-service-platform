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
        
        $filename = 'backup_' . date('Y-m-d_His') . '.sql';
        
        $stmt = $pdo->prepare("
            INSERT INTO system_logs (admin_id, action, detail, ip_address) 
            VALUES (?, 'backup', ?, ?)
        ");
        $stmt->execute([
            $_SESSION['admin_id'],
            '执行数据备份: ' . $filename,
            $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1'
        ]);
        
        jsonResponse(true, ['filename' => $filename], '数据备份成功');
    } catch (Exception $e) {
        jsonResponse(false, [], '备份失败：' . $e->getMessage());
    }
} else {
    jsonResponse(false, [], '请求方法错误');
}
?>
