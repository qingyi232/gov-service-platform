<?php
session_start();
require_once '../config/database.php';

// 检查管理员登录
if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

try {
    $pdo = getDBConnection();
    
    $stmt = $pdo->query("
        SELECT 
            id, role_name, description, permissions, created_at
        FROM roles
        ORDER BY id ASC
    ");
    
    $roles = $stmt->fetchAll();
    jsonResponse(true, ['roles' => $roles]);
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败：' . $e->getMessage());
}
?>
