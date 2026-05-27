<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['user_id'])) {
    jsonResponse(false, [], '请先登录');
}

try {
    $pdo = getDBConnection();
    $user_id = $_SESSION['user_id'];
    
    // 获取用户的所有工单
    $stmt = $pdo->prepare("
        SELECT 
            id, order_number, item_name, status, 
            submit_time, estimated_time, remark,
            CASE status
                WHEN 'pending' THEN '待处理'
                WHEN 'processing' THEN '处理中'
                WHEN 'completed' THEN '已完成'
                WHEN 'rejected' THEN '已驳回'
                WHEN 'cancelled' THEN '已取消'
            END as status_text
        FROM service_orders 
        WHERE user_id = ? 
        ORDER BY submit_time DESC
    ");
    
    $stmt->execute([$user_id]);
    $orders = $stmt->fetchAll();
    
    jsonResponse(true, ['orders' => $orders]);
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败');
}
?>
