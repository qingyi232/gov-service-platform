<?php
require_once '../config/database.php';

$keyword = $_GET['keyword'] ?? $_GET['order_number'] ?? '';

if (!$keyword) {
    jsonResponse(false, [], '请输入查询关键词');
}

try {
    $pdo = getDBConnection();
    
    $stmt = $pdo->prepare("
        SELECT order_number, item_name, status, submit_time, estimated_time, remark
        FROM service_orders 
        WHERE order_number = ? OR item_name LIKE ?
        ORDER BY submit_time DESC
        LIMIT 10
    ");
    $stmt->execute([$keyword, '%' . $keyword . '%']);
    $orders = $stmt->fetchAll();
    
    if (count($orders) > 0) {
        jsonResponse(true, ['orders' => $orders]);
    } else {
        jsonResponse(false, [], '未找到匹配的工单');
    }
} catch (Exception $e) {
    jsonResponse(false, [], '查询失败');
}
?>
