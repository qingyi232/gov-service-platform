<?php
session_start();
require_once '../config/database.php';

if (!isset($_SESSION['user_id'])) {
    jsonResponse(false, [], '请先登录');
}

$order_number = $_POST['order_number'] ?? '';

if (!$order_number) {
    jsonResponse(false, [], '参数错误：缺少工单号');
}

try {
    $pdo = getDBConnection();
    $user_id = $_SESSION['user_id'];
    
    $stmt = $pdo->prepare("
        SELECT id, status FROM service_orders 
        WHERE order_number = ? AND user_id = ?
    ");
    $stmt->execute([$order_number, $user_id]);
    $order = $stmt->fetch();
    
    if (!$order) {
        jsonResponse(false, [], '工单不存在或无权操作');
    }
    
    if ($order['status'] !== 'pending') {
        jsonResponse(false, [], '只有待处理的工单才能取消');
    }
    
    $stmt = $pdo->prepare("
        UPDATE service_orders 
        SET status = 'cancelled', remark = CONCAT(IFNULL(remark, ''), ' [用户主动取消]')
        WHERE id = ? AND user_id = ?
    ");
    $stmt->execute([$order['id'], $user_id]);
    
    jsonResponse(true, [], '工单已取消');
} catch (Exception $e) {
    jsonResponse(false, [], '取消失败，请稍后重试');
}
?>
