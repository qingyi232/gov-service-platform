<?php
require_once '../config/database.php';

try {
    $pdo = getDBConnection();
    
    $pdo->exec("ALTER TABLE service_orders MODIFY COLUMN status ENUM('pending', 'processing', 'completed', 'rejected', 'cancelled') DEFAULT 'pending' COMMENT '状态'");
    
    echo "迁移成功：service_orders 表已添加 cancelled 状态\n";
} catch (Exception $e) {
    echo "迁移失败：" . $e->getMessage() . "\n";
}
?>
