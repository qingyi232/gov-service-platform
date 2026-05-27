<?php
session_start();
require_once '../config/database.php';

// 检查管理员登录
if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

try {
    $pdo = getDBConnection();
    $type = $_GET['type'] ?? 'all';
    $limit = $_GET['limit'] ?? 100;
    
    $sql = "
        SELECT 
            l.id, l.log_type, l.action, l.description, l.ip_address, l.created_at,
            s.real_name as operator_name,
            CASE l.log_type
                WHEN 'login' THEN '登录'
                WHEN 'operation' THEN '操作'
                WHEN 'system' THEN '系统'
                WHEN 'error' THEN '错误'
            END as type_text
        FROM system_logs l
        LEFT JOIN staff s ON l.operator_id = s.id
    ";
    
    if ($type !== 'all') {
        $sql .= " WHERE l.log_type = ?";
        $stmt = $pdo->prepare($sql . " ORDER BY l.created_at DESC LIMIT ?");
        $stmt->execute([$type, (int)$limit]);
    } else {
        $stmt = $pdo->prepare($sql . " ORDER BY l.created_at DESC LIMIT ?");
        $stmt->execute([(int)$limit]);
    }
    
    $logs = $stmt->fetchAll();
    jsonResponse(true, ['logs' => $logs]);
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败：' . $e->getMessage());
}
?>
