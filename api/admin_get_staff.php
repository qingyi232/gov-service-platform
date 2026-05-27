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
            s.id, s.username, s.real_name, s.department, s.position, 
            s.phone, s.status, s.created_at,
            r.role_name,
            CASE s.status
                WHEN 1 THEN '正常'
                WHEN 0 THEN '禁用'
            END as status_text
        FROM staff s
        LEFT JOIN roles r ON s.role_id = r.id
        ORDER BY s.created_at DESC
    ");
    
    $staff = $stmt->fetchAll();
    jsonResponse(true, ['staff' => $staff]);
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败：' . $e->getMessage());
}
?>
