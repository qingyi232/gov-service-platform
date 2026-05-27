<?php
session_start();
require_once '../config/database.php';

// 检查管理员登录
if (!isset($_SESSION['admin_id'])) {
    jsonResponse(false, [], '请先登录');
}

try {
    $pdo = getDBConnection();
    $status = $_GET['status'] ?? 'all';
    
    // 构建查询
    $sql = "
        SELECT 
            o.id, o.order_number, o.item_name, o.status,
            o.submit_time, o.estimated_time, o.remark,
            u.real_name as user_name, u.phone as user_phone,
            s.real_name as staff_name,
            CASE o.status
                WHEN 'pending' THEN '待处理'
                WHEN 'processing' THEN '处理中'
                WHEN 'completed' THEN '已完成'
                WHEN 'rejected' THEN '已驳回'
                WHEN 'cancelled' THEN '已取消'
            END as status_text
        FROM service_orders o
        LEFT JOIN users u ON o.user_id = u.id
        LEFT JOIN staff s ON o.staff_id = s.id
    ";
    
    if ($status !== 'all') {
        $sql .= " WHERE o.status = ?";
        $stmt = $pdo->prepare($sql . " ORDER BY o.submit_time DESC");
        $stmt->execute([$status]);
    } else {
        $stmt = $pdo->prepare($sql . " ORDER BY o.submit_time DESC");
        $stmt->execute();
    }
    
    $orders = $stmt->fetchAll();
    
    jsonResponse(true, ['orders' => $orders]);
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败：' . $e->getMessage());
}
?>
